import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const allowed=new Map([['image/jpeg','jpg'],['image/png','png'],['image/webp','webp']]);
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});
  const form=await request.formData();const file=form.get('avatar');
  if(!(file instanceof File)||!file.size)return new Response('Selecciona una imagen',{status:400});
  const extension=allowed.get(file.type);
  if(!extension)return new Response('Usa una imagen JPG, PNG o WebP',{status:415});
  if(file.size>5*1024*1024)return new Response('La imagen supera el máximo de 5 MB',{status:413});
  const previous=await env.DB.prepare('SELECT p.avatar_asset_id,f.storage_key FROM user_profiles p LEFT JOIN file_assets f ON f.id=p.avatar_asset_id WHERE p.user_id=?').bind(locals.user.id).first<{avatar_asset_id:string|null;storage_key:string|null}>();
  const id=crypto.randomUUID();const key=`avatars/${locals.user.id}/${id}.${extension}`;
  await env.STORAGE.put(key,file.stream(),{httpMetadata:{contentType:file.type}});
  await env.DB.batch([
    env.DB.prepare('INSERT INTO file_assets(id,storage_key,original_name,mime_type,size,owner_id,visibility) VALUES(?,?,?,?,?,?,?)').bind(id,key,file.name,file.type,file.size,locals.user.id,'private'),
    env.DB.prepare(`INSERT INTO user_profiles(user_id,avatar_asset_id,updated_at) VALUES(?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET avatar_asset_id=excluded.avatar_asset_id,updated_at=CURRENT_TIMESTAMP`).bind(locals.user.id,id)
  ]);
  if(previous?.storage_key){await env.STORAGE.delete(previous.storage_key);if(previous.avatar_asset_id)await env.DB.prepare('DELETE FROM file_assets WHERE id=?').bind(previous.avatar_asset_id).run()}
  return redirect('/aula/perfil?saved=avatar',303);
};
