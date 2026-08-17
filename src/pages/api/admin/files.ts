import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const text=(form:FormData,key:string,max=1000)=>String(form.get(key)??'').trim().slice(0,max);
const safeReturn=(form:FormData)=>{
  const requested=text(form,'_return');
  if(!requested.startsWith('/admin/'))return '/admin/biblioteca';
  try{const url=new URL(requested,'https://sapere.cl');return `${url.pathname}${url.search}`}catch{return '/admin/biblioteca'}
};

export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const form=await request.formData();const file=form.get('file');
  if(!(file instanceof File)||!file.size)return new Response('Archivo requerido',{status:400});
  if(file.size>250*1024*1024)return new Response('El archivo supera 250 MB',{status:413});

  const courseSlug=text(form,'courseSlug',180),lessonId=text(form,'lessonId',100);
  if((courseSlug&&!lessonId)||(!courseSlug&&lessonId))return new Response('Curso o lección incompletos',{status:400});
  if(courseSlug){
    const lesson=await env.DB.prepare("SELECT id FROM lessons WHERE id=? AND course_slug=? AND status!='archived'").bind(lessonId,courseSlug).first();
    if(!lesson)return new Response('La lección seleccionada no pertenece a este curso',{status:400});
  }

  const id=crypto.randomUUID();const safe=file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').toLowerCase()||'archivo';
  const key=`uploads/${new Date().toISOString().slice(0,10)}/${id}-${safe}`;const mime=file.type||'application/octet-stream';
  await env.STORAGE.put(key,file.stream(),{httpMetadata:{contentType:mime}});
  try{
    const statements=[env.DB.prepare('INSERT INTO file_assets(id,storage_key,original_name,mime_type,size,owner_id,visibility) VALUES(?,?,?,?,?,?,?)').bind(id,key,file.name,mime,file.size,locals.user.id,'course')];
    if(courseSlug){
      const next=await env.DB.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 value FROM content_blocks WHERE lesson_id=?').bind(lessonId).first<{value:number}>();
      const blockId=crypto.randomUUID();const block={assetId:id,url:`/api/files/${id}`,name:file.name};
      statements.push(env.DB.prepare('INSERT INTO content_blocks(id,lesson_id,type,data_json,sort_order) VALUES(?,?,?,?,?)').bind(blockId,lessonId,'file',JSON.stringify(block),Number(next?.value??0)));
      statements.push(env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'create','content_block',blockId,JSON.stringify({type:'file',assetId:id,course:courseSlug})));
    }
    await env.DB.batch(statements);
  }catch(error){await env.STORAGE.delete(key);throw error}

  if(form.has('_return')){
    const url=new URL(safeReturn(form),'https://sapere.cl');url.searchParams.set('uploaded','1');
    return redirect(`${url.pathname}${url.search}`,303);
  }
  return Response.json({ok:true,id,name:file.name,size:file.size});
};
