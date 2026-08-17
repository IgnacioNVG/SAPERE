import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const value=(form:FormData,key:string,max=4000)=>String(form.get(key)??'').trim().slice(0,max);
const kinds=new Set(['meeting','activity','deadline','reminder','milestone']);
const colors=new Set(['sage','purple','terracotta','ink']);
const timezones=new Set(['America/Santiago','America/Buenos_Aires','UTC']);
const roles=new Set(['student','content_editor','admin']);
const datePattern=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const normalizeDate=(input:string)=>input.length===16?`${input}:00`:input;
const safeUrl=(input:string)=>{if(!input)return '';try{const url=new URL(input);return ['http:','https:'].includes(url.protocol)?url.toString():''}catch{return ''}};

async function validatedTargets(db:D1Database,raw:string[]){
  const parsed=raw.map(item=>{const split=item.indexOf(':');return split>0?{type:item.slice(0,split),id:item.slice(split+1)}:null}).filter(Boolean) as Array<{type:string;id:string}>;
  const unique=[...new Map(parsed.map(target=>[`${target.type}:${target.id}`,target])).values()];
  if(!unique.length)throw new Error('Selecciona al menos un destinatario.');
  for(const target of unique){
    if(!['all','user','course','role','group'].includes(target.type))throw new Error('Hay un destinatario no válido.');
    if(target.type==='all'&&target.id!=='*')throw new Error('El alcance general no es válido.');
    if(target.type==='role'&&!roles.has(target.id))throw new Error('El rol destinatario no es válido.');
    if(target.type==='course'&&!await db.prepare("SELECT 1 ok FROM courses WHERE slug=? AND status!='archived'").bind(target.id).first())throw new Error('Uno de los cursos ya no está disponible.');
    if(target.type==='user'&&!await db.prepare("SELECT 1 ok FROM users WHERE id=? AND status='active'").bind(target.id).first())throw new Error('Una de las personas ya no está activa.');
    if(target.type==='group'&&!await db.prepare("SELECT 1 ok FROM calendar_groups WHERE id=? AND status='active'").bind(target.id).first())throw new Error('Uno de los grupos ya no está activo.');
  }
  return unique;
}

export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const db=env.DB;const form=await request.formData();const action=value(form,'action',30);const eventId=value(form,'eventId',100);const isAdmin=locals.user.role==='admin';
  const returnTo=value(form,'_return',1000);const destination=returnTo.startsWith('/admin/calendario')&&!returnTo.startsWith('//')?returnTo:'/admin/calendario';
  try{
    if(['cancel','complete'].includes(action)){
      const current=await db.prepare('SELECT id,created_by FROM calendar_events WHERE id=?').bind(eventId).first<any>();
      if(!current)return new Response('Evento no encontrado.',{status:404});
      if(!isAdmin&&current.created_by!==locals.user.id)return new Response('Solo puedes administrar los eventos que creaste.',{status:403});
      const status=action==='cancel'?'cancelled':'completed';
      await db.batch([
        db.prepare('UPDATE calendar_events SET status=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(status,locals.user.id,eventId),
        db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'calendar_event',eventId,JSON.stringify({status}))
      ]);
      return redirect(`${destination}${destination.includes('?')?'&':'?'}saved=1`,303);
    }
    if(!['create','update'].includes(action))return new Response('Acción no válida.',{status:400});
    const title=value(form,'title',180);const starts=value(form,'startsAt',30);const ends=value(form,'endsAt',30);
    if(!title||!datePattern.test(starts)||!datePattern.test(ends))return new Response('Completa título, inicio y término.',{status:400});
    const startsAt=normalizeDate(starts);const endsAt=normalizeDate(ends);
    if(endsAt<startsAt)return new Response('El término no puede ser anterior al inicio.',{status:400});
    const kind=kinds.has(value(form,'kind',30))?value(form,'kind',30):'meeting';
    const color=colors.has(value(form,'color',30))?value(form,'color',30):'sage';
    const timezone=timezones.has(value(form,'timezone',50))?value(form,'timezone',50):'America/Santiago';
    const meetingRaw=value(form,'meetingUrl',600);const meetingUrl=safeUrl(meetingRaw);if(meetingRaw&&!meetingUrl)return new Response('El enlace de reunión debe comenzar con http:// o https://.',{status:400});
    const contextCourse=value(form,'contextCourse',100);
    if(contextCourse&&!await db.prepare("SELECT 1 ok FROM courses WHERE slug=? AND status!='archived'").bind(contextCourse).first())return new Response('El curso relacionado no está disponible.',{status:400});
    const targets=await validatedTargets(db,form.getAll('targets').map(String));
    const id=action==='create'?crypto.randomUUID():eventId;
    if(action==='update'){
      const current=await db.prepare('SELECT id,created_by FROM calendar_events WHERE id=?').bind(id).first<any>();
      if(!current)return new Response('Evento no encontrado.',{status:404});
      if(!isAdmin&&current.created_by!==locals.user.id)return new Response('Solo puedes editar los eventos que creaste.',{status:403});
    }
    const data=[title,value(form,'description'),kind,startsAt,endsAt,form.has('allDay')?1:0,timezone,value(form,'location',240),meetingUrl,contextCourse||null,color,form.has('rsvp')?1:0];
    const statements:D1PreparedStatement[]=[];
    if(action==='create')statements.push(db.prepare(`INSERT INTO calendar_events(id,title,description,kind,starts_at,ends_at,all_day,timezone,location,meeting_url,context_course_slug,color,rsvp_enabled,created_by,updated_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id,...data,locals.user.id,locals.user.id));
    else statements.push(db.prepare(`UPDATE calendar_events SET title=?,description=?,kind=?,starts_at=?,ends_at=?,all_day=?,timezone=?,location=?,meeting_url=?,context_course_slug=?,color=?,rsvp_enabled=?,status='scheduled',updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(...data,locals.user.id,id));
    statements.push(db.prepare('DELETE FROM calendar_event_targets WHERE event_id=?').bind(id));
    for(const target of targets)statements.push(db.prepare('INSERT INTO calendar_event_targets(event_id,target_type,target_id) VALUES(?,?,?)').bind(id,target.type,target.id));
    statements.push(db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'calendar_event',id,JSON.stringify({targets:targets.map(target=>`@${target.type}:${target.id}`)})));
    await db.batch(statements);
    return redirect(`${destination}${destination.includes('?')?'&':'?'}saved=1`,303);
  }catch(error){return new Response(error instanceof Error?error.message:'No fue posible guardar el evento.',{status:400})}
};
