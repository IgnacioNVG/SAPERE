import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const allowedImages=new Map([['image/jpeg','jpg'],['image/png','png'],['image/webp','webp']]);
const text=(form:FormData,key:string,max:number)=>String(form.get(key)??'').trim().slice(0,max);
const safeUrl=(value:string)=>!value||/^https:\/\//i.test(value)?value:'';

export const POST:APIRoute=async({request,locals,params,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});const slug=params.slug??'';
  const member=await env.DB.prepare('SELECT slug,user_id,display_name,avatar_asset_id FROM public_team_members WHERE slug=?').bind(slug).first<{slug:string;user_id:string|null;display_name:string;avatar_asset_id:string|null}>();
  if(!member)return new Response('Perfil no encontrado',{status:404});
  const canEdit=locals.user.role==='admin'||member.user_id===locals.user.id;if(!canEdit)return new Response('No puedes editar esta ficha.',{status:403});
  const form=await request.formData();const rawEmail=text(form,'public_email',180).toLowerCase();const publicEmail=!rawEmail||/^\S+@\S+\.\S+$/.test(rawEmail)?rawEmail:'';
  const tags=text(form,'specialties',500).split(',').map(tag=>tag.trim()).filter(Boolean).slice(0,8);
  const file=form.get('avatar');let avatarId=member.avatar_asset_id;let newKey='';let oldAsset:{id:string;storage_key:string}|null=null;
  if(file instanceof File&&file.size){
    const extension=allowedImages.get(file.type);if(!extension)return new Response('Usa una imagen JPG, PNG o WebP',{status:415});if(file.size>5*1024*1024)return new Response('La imagen supera 5 MB',{status:413});
    if(member.avatar_asset_id)oldAsset=await env.DB.prepare('SELECT id,storage_key FROM file_assets WHERE id=?').bind(member.avatar_asset_id).first<{id:string;storage_key:string}>();
    avatarId=crypto.randomUUID();newKey=`public/team/${slug}/${avatarId}.${extension}`;await env.STORAGE.put(newKey,file.stream(),{httpMetadata:{contentType:file.type}});
    await env.DB.prepare('INSERT INTO file_assets(id,storage_key,original_name,mime_type,size,owner_id,visibility) VALUES(?,?,?,?,?,?,?)').bind(avatarId,newKey,file.name,file.type,file.size,locals.user.id,'public').run();
  }
  const published=locals.user.role==='admin'?(form.get('published')==='on'?1:0):undefined;const order=locals.user.role==='admin'?Math.max(0,Math.min(99,Number(form.get('sort_order')??0)||0)):undefined;
  try{
    await env.DB.batch([
      env.DB.prepare(`UPDATE public_team_members SET display_name=?,role_title=?,short_bio=?,bio=?,location=?,public_email=?,linkedin_url=?,website_url=?,specialties_json=?,avatar_asset_id=?,published=COALESCE(?,published),sort_order=COALESCE(?,sort_order),updated_at=CURRENT_TIMESTAMP WHERE slug=?`).bind(text(form,'display_name',120)||member.display_name,text(form,'role_title',180),text(form,'short_bio',360),text(form,'bio',1800),text(form,'location',120),publicEmail,safeUrl(text(form,'linkedin_url',300)),safeUrl(text(form,'website_url',300)),JSON.stringify(tags),avatarId,published??null,order??null,slug),
      env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'public_team_updated','public_team_member',slug,JSON.stringify({avatarChanged:avatarId!==member.avatar_asset_id}))
    ]);
  }catch(error){if(newKey){await env.STORAGE.delete(newKey);if(avatarId)await env.DB.prepare('DELETE FROM file_assets WHERE id=?').bind(avatarId).run()}throw error}
  if(oldAsset){await env.STORAGE.delete(oldAsset.storage_key);await env.DB.prepare('DELETE FROM file_assets WHERE id=?').bind(oldAsset.id).run()}
  return redirect(`/admin/sitio/equipo/${slug}?saved=1`,303);
};
