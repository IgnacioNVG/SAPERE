import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {defaultHome,type HomeContent} from '../../../lib/public-site';

const limit=(value:FormDataEntryValue|null,max:number)=>String(value??'').trim().slice(0,max);
const safeHref=(value:string,fallback:string)=>/^(\/(?!\/)|#|https:\/\/|mailto:)/i.test(value)?value:fallback;

export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||locals.user.role!=='admin')return new Response('Sólo una administradora web puede editar esta página.',{status:403});
  const form=await request.formData();const content={} as HomeContent;
  for(const [key,fallback] of Object.entries(defaultHome)){
    const max=key.toLowerCase().includes('description')?900:key.toLowerCase().includes('title')?180:120;
    (content as any)[key]=limit(form.get(key),max)||fallback;
  }
  content.primaryHref=safeHref(limit(form.get('primaryHref'),300),defaultHome.primaryHref);
  content.secondaryHref=safeHref(limit(form.get('secondaryHref'),300),defaultHome.secondaryHref);
  const email=limit(form.get('contactEmail'),180).toLowerCase();content.contactEmail=/^\S+@\S+\.\S+$/.test(email)?email:defaultHome.contactEmail;
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO public_pages(id,content_json,updated_by,updated_at) VALUES('home',?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET content_json=excluded.content_json,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP`).bind(JSON.stringify(content),locals.user.id),
    env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'public_home_updated','public_page','home','{}')
  ]);
  return redirect('/admin/sitio?saved=1',303);
};
