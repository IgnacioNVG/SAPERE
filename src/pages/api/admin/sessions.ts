import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
const value=(form:FormData,key:string,max=4000)=>String(form.get(key)??'').trim().slice(0,max);
const datePattern=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const safeUrl=(input:string)=>{if(!input)return '';try{const url=new URL(input);return ['http:','https:'].includes(url.protocol)?url.toString():''}catch{return ''}};
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const form=await request.formData();const action=value(form,'action',30);const id=value(form,'sessionId',100);const db=env.DB;
  if(action==='create'||action==='update'){
    const course=value(form,'courseSlug',100);const modality=['presencial','sincronica','acompanamiento'].includes(value(form,'modality'))?value(form,'modality'):'sincronica';const startsAt=value(form,'startsAt',30);const endsAt=value(form,'endsAt',30);
    if(!course||!value(form,'title',180)||!datePattern.test(startsAt)||!datePattern.test(endsAt))return new Response('Completa curso, título, inicio y término.',{status:400});
    if(endsAt<startsAt)return new Response('El término no puede ser anterior al inicio.',{status:400});if(!await db.prepare("SELECT 1 ok FROM courses WHERE slug=? AND status!='archived'").bind(course).first())return new Response('El curso ya no está disponible.',{status:400});
    const meetingRaw=value(form,'meetingUrl',600);const recordingRaw=value(form,'recordingUrl',600);const meetingUrl=safeUrl(meetingRaw);const recordingUrl=safeUrl(recordingRaw);if(meetingRaw&&!meetingUrl||recordingRaw&&!recordingUrl)return new Response('Los enlaces deben comenzar con http:// o https://.',{status:400});
    const entityId=action==='create'?crypto.randomUUID():id;if(action==='update'&&!await db.prepare('SELECT 1 ok FROM course_sessions WHERE id=?').bind(entityId).first())return new Response('Sesión no encontrada.',{status:404});
    if(action==='create')await db.prepare(`INSERT INTO course_sessions(id,course_slug,title,modality,starts_at,ends_at,location,meeting_url,recording_url,notes,required,created_by)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).bind(entityId,course,value(form,'title',180),modality,startsAt,endsAt,value(form,'location',240),meetingUrl,recordingUrl,value(form,'notes'),form.has('required')?1:0,locals.user.id).run();
    else await db.prepare(`UPDATE course_sessions SET course_slug=?,title=?,modality=?,starts_at=?,ends_at=?,location=?,meeting_url=?,recording_url=?,notes=?,required=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
      .bind(course,value(form,'title',180),modality,startsAt,endsAt,value(form,'location',240),meetingUrl,recordingUrl,value(form,'notes'),form.has('required')?1:0,entityId).run();
    if(form.has('required'))await db.prepare('UPDATE courses SET attendance_required=1 WHERE slug=?').bind(course).run();
    await db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'course_session',entityId,JSON.stringify({course,modality})).run();
  }else if(action==='complete'||action==='cancel'){
    if(!await db.prepare('SELECT 1 ok FROM course_sessions WHERE id=?').bind(id).first())return new Response('Sesión no encontrada.',{status:404});await db.prepare('UPDATE course_sessions SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(action==='complete'?'completed':'cancelled',id).run();
    await db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'course_session',id,'{}').run();
  }else if(action==='attendance'){
    const session=await db.prepare('SELECT course_slug FROM course_sessions WHERE id=?').bind(id).first<any>();if(!session)return new Response('Sesión inválida',{status:400});
    const allowed=await db.prepare("SELECT id FROM enrollments WHERE course_slug=? AND status IN ('active','completed')").bind(session.course_slug).all<{id:string}>();const allowedIds=new Set(allowed.results.map(row=>row.id));const statements:D1PreparedStatement[]=[];
    for(const enrollmentId of form.getAll('enrollmentId').map(String)){
      if(!allowedIds.has(enrollmentId))continue;
      const status=value(form,`status_${enrollmentId}`,20);const safe=['pending','present','absent','justified','partial'].includes(status)?status:'pending';
      const minutes=Math.max(0,Math.min(1440,Number(value(form,`minutes_${enrollmentId}`,10))||0));
      statements.push(db.prepare(`INSERT INTO session_attendance(session_id,enrollment_id,status,minutes_attended,notes,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(session_id,enrollment_id) DO UPDATE SET status=excluded.status,minutes_attended=excluded.minutes_attended,notes=excluded.notes,recorded_by=excluded.recorded_by,recorded_at=CURRENT_TIMESTAMP`)
        .bind(id,enrollmentId,safe,minutes,value(form,`notes_${enrollmentId}`,500),locals.user.id));
    }
    if(statements.length)await db.batch(statements);
    await db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'course_session',id,JSON.stringify({records:statements.length})).run();
  }
  else return new Response('Acción no válida.',{status:400});
  const target=value(form,'_return',1000);return redirect(target.startsWith('/admin/sesiones')?`${target}${target.includes('?')?'&':'?'}saved=1`:'/admin/sesiones?saved=1',303);
};
