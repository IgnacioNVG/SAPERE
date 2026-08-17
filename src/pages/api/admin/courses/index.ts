import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const slugify=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,70)||'curso';
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const form=await request.formData();const title=String(form.get('title')??'').trim().slice(0,180);
  if(!title)return new Response('El nombre del curso es obligatorio',{status:400});
  const base=slugify(title);let slug=base;let suffix=2;
  while(await env.DB.prepare('SELECT 1 found FROM courses WHERE slug=?').bind(slug).first())slug=`${base}-${suffix++}`;
  const shortTitle=String(form.get('shortTitle')??title).trim().slice(0,100)||title;
  const description=String(form.get('description')??'').trim().slice(0,1200);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO courses(slug,title,short_title,description,status,visibility,created_by,updated_by)
      VALUES(?,?,?,?,'draft','enrolled',?,?)`).bind(slug,title,shortTitle,description,locals.user.id,locals.user.id),
    env.DB.prepare('INSERT INTO course_certificates(course_slug,display_name) VALUES(?,?)').bind(slug,title),
    env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'create','course',slug,JSON.stringify({title}))
  ]);
  return redirect(`/admin/cursos/${slug}?created=1`,303);
};
