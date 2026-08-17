import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {issuePasswordToken} from '../../../../lib/password-access';
import {sendPasswordEmail} from '../../../../lib/email';

export const POST:APIRoute=async({request,locals})=>{
  if(locals.user?.role!=='admin')return Response.json({error:'No autorizado'},{status:403});
  const form=await request.formData();const name=String(form.get('name')??'').trim().slice(0,120);
  const email=String(form.get('email')??'').trim().toLowerCase().slice(0,320);
  const roleValue=String(form.get('role')??'student');const role=['student','content_editor','admin'].includes(roleValue)?roleValue:'student';
  if(!name||!/^\S+@\S+\.\S+$/.test(email))return Response.json({error:'Nombre y correo válido son obligatorios.'},{status:400});
  if(await env.DB.prepare('SELECT 1 found FROM users WHERE email=?').bind(email).first())return Response.json({error:'Ya existe una cuenta con ese correo.'},{status:409});
  const id=crypto.randomUUID();const statements:D1PreparedStatement[]=[
    env.DB.prepare("INSERT INTO users(id,email,name,password_hash,password_salt,password_iterations,role,status,must_set_password) VALUES(?,?,?,'PENDING_ACTIVATION','PENDING_ACTIVATION',100000,?,'active',1)").bind(id,email,name,role),
    env.DB.prepare('INSERT INTO user_profiles(user_id,organization) VALUES(?,?)').bind(id,String(form.get('organization')??'').trim().slice(0,160)),
    env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'create','user',id,JSON.stringify({email,role}))
  ];
  for(const slug of form.getAll('courses').map(String)){
    if(await env.DB.prepare("SELECT 1 found FROM courses WHERE slug=? AND status!='archived'").bind(slug).first())statements.push(env.DB.prepare("INSERT OR IGNORE INTO enrollments(id,user_id,course_slug,status) VALUES(?,?,?,'active')").bind(crypto.randomUUID(),id,slug));
  }
  await env.DB.batch(statements);
  const issued=await issuePasswordToken(env.DB,id,'activation',locals.user.id);
  const url=new URL('/crear-contrasena',request.url);url.searchParams.set('token',issued.token);
  const delivery=await sendPasswordEmail({email,name},url.toString(),'activation');
  return Response.json({ok:true,email,delivery,activationUrl:delivery==='sent'?null:url.toString()});
};
