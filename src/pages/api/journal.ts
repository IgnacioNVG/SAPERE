import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {ensureEnrollment,learningEvent} from '../../lib/learning';
const value=(form:FormData,key:string,max=12000)=>String(form.get(key)??'').trim().slice(0,max);
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});const form=await request.formData();
  const courseSlug=value(form,'courseSlug',100),lessonId=value(form,'lessonId',100)||null,body=value(form,'body');
  if(!courseSlug||!body)return new Response('Curso y reflexión son obligatorios.',{status:400});
  const course=await env.DB.prepare("SELECT 1 found FROM courses WHERE slug=? AND status!='archived'").bind(courseSlug).first();if(!course)return new Response('Curso inválido',{status:400});
  const enrollment=await ensureEnrollment(env.DB,locals.user.id,courseSlug);const id=value(form,'entryId',100)||crypto.randomUUID();
  const existing=await env.DB.prepare('SELECT 1 found FROM journal_entries WHERE id=? AND user_id=?').bind(id,locals.user.id).first();
  if(existing)await env.DB.prepare('UPDATE journal_entries SET title=?,body=?,shared_with_staff=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').bind(value(form,'title',160),body,form.has('shared')?1:0,id,locals.user.id).run();
  else await env.DB.prepare('INSERT INTO journal_entries(id,user_id,enrollment_id,course_slug,lesson_id,title,body,shared_with_staff) VALUES(?,?,?,?,?,?,?,?)').bind(id,locals.user.id,enrollment.id,courseSlug,lessonId,value(form,'title',160),body,form.has('shared')?1:0).run();
  await learningEvent(env.DB,locals.user.id,existing?'journal_updated':'journal_created',{courseSlug,lessonId,data:{entryId:id,shared:form.has('shared')}}).run();
  const target=value(form,'_return',1000);return redirect(target.startsWith('/aula/')?`${target}${target.includes('?')?'&':'?'}journal=saved`:'/aula/bitacora?saved=1',303);
};
