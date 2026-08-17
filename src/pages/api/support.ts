import type {APIRoute} from 'astro';import {env} from 'cloudflare:workers';
const value=(form:FormData,key:string,max=8000)=>String(form.get(key)??'').trim().slice(0,max);
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});const form=await request.formData();const action=value(form,'action',30);
  if(action==='create'){
    const subject=value(form,'subject',180),message=value(form,'message');if(!subject||!message)return new Response('Asunto y mensaje son obligatorios.',{status:400});
    const course=value(form,'courseSlug',100)||null;const priority=['low','normal','high'].includes(value(form,'priority'))?value(form,'priority'):'normal';
    await env.DB.prepare('INSERT INTO support_tickets(id,user_id,course_slug,subject,message,priority) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,course,subject,message,priority).run();
    return redirect('/aula/soporte?created=1',303);
  }
  if(!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const id=value(form,'ticketId',100);const status=['open','in_progress','resolved'].includes(value(form,'status'))?value(form,'status'):'open';
  await env.DB.prepare(`UPDATE support_tickets SET status=?,response=?,assigned_to=?,updated_at=CURRENT_TIMESTAMP,resolved_at=CASE WHEN ?='resolved' THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id=?`).bind(status,value(form,'response'),locals.user.id,status,id).run();
  return redirect('/admin/soporte?saved=1',303);
};
