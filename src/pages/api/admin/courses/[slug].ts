import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const value=(form:FormData,key:string,max=4000)=>String(form.get(key)??'').trim().slice(0,max);
const checked=(form:FormData,key:string)=>form.get(key)==='on'||form.get(key)==='1';
const safeReturn=(form:FormData,slug:string)=>{const path=value(form,'_return',1000);return path.startsWith(`/admin/cursos/${slug}`)?path:`/admin/cursos/${slug}`};
const audit=(db:D1Database,actor:string,action:string,entity:string,id:string,data:unknown={})=>db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),actor,action,entity,id,JSON.stringify(data));

async function move(db:D1Database,table:string,id:string,parentColumn:string,parentId:string,direction:string){
  const current=await db.prepare(`SELECT id,sort_order FROM ${table} WHERE id=?`).bind(id).first<{id:string;sort_order:number}>();if(!current)return;
  const operator=direction==='up'?'<':'>';const order=direction==='up'?'DESC':'ASC';
  const neighbor=await db.prepare(`SELECT id,sort_order FROM ${table} WHERE ${parentColumn}=? AND sort_order ${operator} ? ORDER BY sort_order ${order} LIMIT 1`).bind(parentId,current.sort_order).first<{id:string;sort_order:number}>();
  if(neighbor)await db.batch([db.prepare(`UPDATE ${table} SET sort_order=? WHERE id=?`).bind(neighbor.sort_order,current.id),db.prepare(`UPDATE ${table} SET sort_order=? WHERE id=?`).bind(current.sort_order,neighbor.id)]);
}

async function courseSnapshot(db:D1Database,slug:string){
  const course=await db.prepare('SELECT * FROM courses WHERE slug=?').bind(slug).first<any>();
  const modules=await db.prepare("SELECT * FROM course_modules WHERE course_slug=? AND status!='archived' ORDER BY sort_order").bind(slug).all<any>();
  const items=await db.prepare('SELECT * FROM course_items WHERE course_slug=? ORDER BY kind,sort_order').bind(slug).all<any>();
  const certificate=await db.prepare('SELECT * FROM course_certificates WHERE course_slug=?').bind(slug).first<any>();
  const hydrated=[] as any[];
  for(const module of modules.results){
    const lessons=await db.prepare("SELECT * FROM lessons WHERE module_id=? AND status!='archived' ORDER BY sort_order").bind(module.id).all<any>();
    const lessonData=[] as any[];
    for(const lesson of lessons.results){
      const blocks=await db.prepare('SELECT * FROM content_blocks WHERE lesson_id=? ORDER BY sort_order').bind(lesson.id).all<any>();
      const evaluation=await db.prepare('SELECT * FROM evaluation_configs WHERE lesson_id=?').bind(lesson.id).first<any>();
      const questions=await db.prepare('SELECT * FROM evaluation_questions WHERE lesson_id=? ORDER BY sort_order').bind(lesson.id).all<any>();
      lessonData.push({...lesson,blocks:blocks.results,evaluation,questions:questions.results});
    }
    hydrated.push({...module,lessons:lessonData});
  }
  return {course,items:items.results,modules:hydrated,certificate};
}

function blockData(form:FormData,type:string,kind:string){
  if(type==='rich_text')return {html:value(form,'html',30000)};
  if(type==='callout')return {text:value(form,'text',6000)};
  if(type==='video')return {provider:'youtube',url:value(form,'url',500),title:value(form,'title',200)};
  if(type==='file'){const assetId=value(form,'assetId',80);return {assetId,url:assetId?`/api/files/${assetId}`:'',name:value(form,'name',240)}};
  if(type==='embed'&&kind==='markmap')return {kind,markdown:value(form,'markdown',30000)};
  if(type==='embed'&&kind==='flashcards'){
    const fronts=form.getAll('front').map(String),backs=form.getAll('back').map(String);
    return {kind,cards:fronts.map((front,index)=>({front:front.trim().slice(0,1000),back:(backs[index]??'').trim().slice(0,3000)})).filter(card=>card.front||card.back)};
  }
  return {};
}

export const POST:APIRoute=async({request,locals,params,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const slug=params.slug;if(!slug)return new Response('Curso inválido',{status:400});
  const db=env.DB;const form=await request.formData();const action=String(form.getAll('action').at(-1)??'').trim().slice(0,60);const actor=locals.user.id;
  const exists=await db.prepare('SELECT 1 found FROM courses WHERE slug=?').bind(slug).first();if(!exists)return new Response('Curso no encontrado',{status:404});

  if(action==='update_info'){
    const accent=['sage','purple','terracotta'].includes(value(form,'accent'))?value(form,'accent'):'sage';
    await db.prepare(`UPDATE courses SET title=?,short_title=?,eyebrow=?,description=?,duration=?,level=?,modality=?,accent=?,deliverable=?,visibility=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?`).bind(value(form,'title',180),value(form,'shortTitle',100),value(form,'eyebrow',140),value(form,'description',4000),value(form,'duration',80),value(form,'level',80),value(form,'modality',120),accent,value(form,'deliverable',2000),value(form,'visibility',20)||'enrolled',actor,slug).run();
    const statements:D1PreparedStatement[]=[db.prepare('DELETE FROM course_items WHERE course_slug=?').bind(slug)];
    for(const [kind,key] of [['objective','objectives'],['resource_label','resources'],['bibliography','bibliography']] as const){
      value(form,key,20000).split(/\r?\n/).map(line=>line.trim()).filter(Boolean).forEach((line,index)=>statements.push(db.prepare('INSERT INTO course_items(id,course_slug,kind,value,sort_order) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),slug,kind,line,index)));
    }
    statements.push(audit(db,actor,'update','course',slug,{section:'info'}));await db.batch(statements);
  }else if(action==='update_evaluation'){
    await db.batch([db.prepare('UPDATE courses SET progress_required=?,passing_score=?,sequential=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?').bind(Math.max(0,Math.min(100,Number(value(form,'progressRequired'))||100)),Math.max(0,Math.min(100,Number(value(form,'passingScore'))||70)),checked(form,'sequential')?1:0,actor,slug),audit(db,actor,'update','course',slug,{section:'evaluation'})]);
  }else if(action==='update_certificate'){
    await db.prepare(`INSERT INTO course_certificates(course_slug,enabled,display_name,hours,requirement,signer_name,signer_role,folio_prefix,updated_at) VALUES(?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(course_slug) DO UPDATE SET enabled=excluded.enabled,display_name=excluded.display_name,hours=excluded.hours,requirement=excluded.requirement,signer_name=excluded.signer_name,signer_role=excluded.signer_role,folio_prefix=excluded.folio_prefix,updated_at=CURRENT_TIMESTAMP`).bind(slug,checked(form,'enabled')?1:0,value(form,'displayName',180),Math.max(0,Number(value(form,'hours'))||0),value(form,'requirement',40)==='course_approved'?'course_approved':'course_complete',value(form,'signerName',140),value(form,'signerRole',140),value(form,'folioPrefix',20).toUpperCase()||'SAP').run();
    await audit(db,actor,'update','certificate',slug).run();
  }else if(action==='add_module'){
    const next=await db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 value FROM course_modules WHERE course_slug=?').bind(slug).first<{value:number}>();const id=crypto.randomUUID();
    await db.batch([db.prepare("INSERT INTO course_modules(id,course_slug,title,description,sort_order,status) VALUES(?,?,?,?,?,'draft')").bind(id,slug,value(form,'title',180)||'Nuevo módulo','',Number(next?.value??0)),audit(db,actor,'create','module',id,{course:slug})]);
  }else if(action==='update_module'){
    const id=value(form,'moduleId',80);await db.batch([db.prepare('UPDATE course_modules SET title=?,description=? WHERE id=? AND course_slug=?').bind(value(form,'title',180),value(form,'description',1200),id,slug),audit(db,actor,'update','module',id)]);
  }else if(action==='delete_module'){
    const id=value(form,'moduleId',80);await db.batch([db.prepare("UPDATE course_modules SET status='archived' WHERE id=? AND course_slug=?").bind(id,slug),db.prepare("UPDATE lessons SET status='archived' WHERE module_id=?").bind(id),audit(db,actor,'archive','module',id)]);
  }else if(action==='move_module')await move(db,'course_modules',value(form,'moduleId',80),'course_slug',slug,value(form,'direction',8));
  else if(action==='add_lesson'){
    const moduleId=value(form,'moduleId',80);const valid=await db.prepare('SELECT 1 found FROM course_modules WHERE id=? AND course_slug=?').bind(moduleId,slug).first();if(!valid)return new Response('Módulo inválido',{status:400});
    const next=await db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 value FROM lessons WHERE module_id=?').bind(moduleId).first<{value:number}>();const id=crypto.randomUUID();
    await db.batch([db.prepare("INSERT INTO lessons(id,module_id,course_slug,title,type,duration,sort_order,status,required) VALUES(?,?,?,?,'lectura','',?,'draft',1)").bind(id,moduleId,slug,value(form,'title',180)||'Nueva lección',Number(next?.value??0)),audit(db,actor,'create','lesson',id,{course:slug})]);
    form.set('_return',`/admin/cursos/${slug}?tab=contenido&lesson=${id}`);
  }else if(action==='update_lesson'){
    const id=value(form,'lessonId',80);const type=['video','lectura','actividad','evaluacion'].includes(value(form,'type'))?value(form,'type'):'lectura';const status=['draft','published'].includes(value(form,'status'))?value(form,'status'):'draft';
    await db.batch([db.prepare('UPDATE lessons SET title=?,type=?,duration=?,status=?,required=? WHERE id=? AND course_slug=?').bind(value(form,'title',180),type,value(form,'duration',80),status,checked(form,'required')?1:0,id,slug),audit(db,actor,'update','lesson',id)]);
  }else if(action==='delete_lesson'){
    const id=value(form,'lessonId',80);await db.batch([db.prepare("UPDATE lessons SET status='archived' WHERE id=? AND course_slug=?").bind(id,slug),audit(db,actor,'archive','lesson',id)]);
  }else if(action==='move_lesson')await move(db,'lessons',value(form,'lessonId',80),'module_id',value(form,'moduleId',80),value(form,'direction',8));
  else if(action==='add_block'){
    const lessonId=value(form,'lessonId',80);const choice=value(form,'blockType',40);const [type,kind]=choice.startsWith('embed_')?['embed',choice.replace('embed_','')]:[choice,''];if(!['rich_text','callout','video','file','embed'].includes(type))return new Response('Tipo de bloque inválido',{status:400});
    const next=await db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 value FROM content_blocks WHERE lesson_id=?').bind(lessonId).first<{value:number}>();const id=crypto.randomUUID();
    const defaults=type==='rich_text'?{html:'Escribe aquí el contenido de la lección.'}:type==='callout'?{text:'Idea clave'}:type==='video'?{provider:'youtube',url:'',title:''}:type==='file'?{assetId:'',url:'',name:''}:kind==='markmap'?{kind,markdown:'# Tema central\n## Idea principal'}:{kind,cards:[{front:'Concepto',back:'Definición'}]};
    await db.batch([db.prepare('INSERT INTO content_blocks(id,lesson_id,type,data_json,sort_order) VALUES(?,?,?,?,?)').bind(id,lessonId,type,JSON.stringify(defaults),Number(next?.value??0)),audit(db,actor,'create','content_block',id,{type,kind})]);
  }else if(action==='update_block'){
    const id=value(form,'blockId',80),type=value(form,'blockType',30),kind=value(form,'blockKind',30);await db.batch([db.prepare('UPDATE content_blocks SET data_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND lesson_id IN (SELECT id FROM lessons WHERE course_slug=?)').bind(JSON.stringify(blockData(form,type,kind)),id,slug),audit(db,actor,'update','content_block',id)]);
  }else if(action==='delete_block'){
    const id=value(form,'blockId',80);await db.batch([db.prepare('DELETE FROM content_blocks WHERE id=? AND lesson_id IN (SELECT id FROM lessons WHERE course_slug=?)').bind(id,slug),audit(db,actor,'delete','content_block',id)]);
  }else if(action==='move_block')await move(db,'content_blocks',value(form,'blockId',80),'lesson_id',value(form,'lessonId',80),value(form,'direction',8));
  else if(action==='publish'){
    const version=await db.prepare('SELECT COALESCE(MAX(version_number),0)+1 value FROM course_versions WHERE course_slug=?').bind(slug).first<{value:number}>();
    const snapshot=await courseSnapshot(db,slug);
    await db.batch([db.prepare("UPDATE courses SET status='published',published_at=CURRENT_TIMESTAMP,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?").bind(actor,slug),db.prepare('INSERT INTO course_versions(id,course_slug,version_number,snapshot_json,published_by) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),slug,Number(version?.value??1),JSON.stringify(snapshot),actor),audit(db,actor,'publish','course',slug)]);
  }
  return redirect(`${safeReturn(form,slug)}${safeReturn(form,slug).includes('?')?'&':'?'}saved=1`,303);
};
