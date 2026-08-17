import type {APIRoute} from 'astro';import {env} from 'cloudflare:workers';import {ensureEnrollment,learningEvent} from '../../lib/learning';
export const POST:APIRoute=async({request,locals,redirect})=>{if(!locals.user)return redirect('/login',303);const form=await request.formData();const slug=String(form.get('courseSlug')??'').trim();
  const course=await env.DB.prepare("SELECT slug,visibility,status FROM courses WHERE slug=? AND status='published'").bind(slug).first<any>();if(!course)return new Response('Curso no disponible',{status:404});
  const existing=await env.DB.prepare('SELECT id FROM enrollments WHERE user_id=? AND course_slug=?').bind(locals.user.id,slug).first();if(!existing&&course.visibility!=='public'&&!['admin','content_editor'].includes(locals.user.role))return new Response('Este curso requiere una matrícula asignada por el equipo SAPERE.',{status:403});
  const enrollment=await ensureEnrollment(env.DB,locals.user.id,slug);await learningEvent(env.DB,locals.user.id,'enrolled',{courseSlug:slug,data:{enrollmentId:enrollment.id,source:'self_service'}}).run();return redirect(`/aula/${slug}`,303);
};
