import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {ensureEnrollment,learningEvent,refreshEnrollmentCompletion,lessonAccess} from '../../../lib/learning';

export const POST:APIRoute=async({request,locals,params,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});const lessonId=params.lesson;if(!lessonId)return new Response('Lección inválida',{status:400});
  const lesson=await env.DB.prepare(`SELECT l.id,l.course_slug,l.type,c.status course_status FROM lessons l JOIN courses c ON c.slug=l.course_slug
    WHERE l.id=? AND l.status!='archived'`).bind(lessonId).first<any>();if(!lesson)return new Response('Lección no encontrada',{status:404});
  if(lesson.type==='evaluacion')return new Response('Las evaluaciones deben responderse y calificarse desde su instrumento.',{status:409});
  if(lesson.course_status!=='published'&&!['admin','content_editor'].includes(locals.user.role))return new Response('Curso no disponible',{status:403});
  if(locals.user.role==='student'){const access=await lessonAccess(env.DB,locals.user.id,lesson.course_slug,lessonId);if(!access.allowed)return new Response(access.reason,{status:403})}
  const enrollment=await ensureEnrollment(env.DB,locals.user.id,lesson.course_slug);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO lesson_progress(enrollment_id,lesson_id,status,score,completed_at,updated_at) VALUES(?,?,'completed',NULL,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
      ON CONFLICT(enrollment_id,lesson_id) DO UPDATE SET status='completed',score=NULL,completed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP`).bind(enrollment.id,lessonId),
    learningEvent(env.DB,locals.user.id,'lesson_completed',{courseSlug:lesson.course_slug,lessonId})
  ]);
  await refreshEnrollmentCompletion(env.DB,enrollment.id,lesson.course_slug);
  const form=await request.formData();const target=String(form.get('_return')??`/aula/${lesson.course_slug}/${lessonId}`);
  return redirect(target.startsWith('/aula/')?`${target}${target.includes('?')?'&':'?'}completed=1`:`/aula/${lesson.course_slug}/${lessonId}?completed=1`,303);
};
