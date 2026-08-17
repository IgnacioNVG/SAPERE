import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

const allowedImages=new Map([['image/jpeg','jpg'],['image/png','png'],['image/webp','webp']]);
const safeReturn=(form:FormData)=>String(form.get('_return')??'')==='/admin/perfil'?'/admin/perfil':'/aula/perfil';

export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});
  const form=await request.formData();
  const text=(key:string,max:number)=>String(form.get(key)??'').trim().slice(0,max);
  const name=text('name',120);if(!name)return new Response('El nombre es obligatorio',{status:400});
  const values=[text('pronouns',60),text('phone',40),text('profession',120),text('organization',160),text('region',100),text('bio',800),text('extraInfo',1200)];

  const file=form.get('avatar');const hasAvatar=file instanceof File&&file.size>0;
  let avatarId:string|null=null,newKey='',previous:{avatar_asset_id:string|null;storage_key:string|null}|null=null;
  if(hasAvatar&&file instanceof File){
    const extension=allowedImages.get(file.type);if(!extension)return new Response('Usa una imagen JPG, PNG o WebP',{status:415});
    if(file.size>5*1024*1024)return new Response('La imagen supera el máximo de 5 MB',{status:413});
    previous=await env.DB.prepare('SELECT p.avatar_asset_id,f.storage_key FROM user_profiles p LEFT JOIN file_assets f ON f.id=p.avatar_asset_id WHERE p.user_id=?').bind(locals.user.id).first<{avatar_asset_id:string|null;storage_key:string|null}>();
    avatarId=crypto.randomUUID();newKey=`avatars/${locals.user.id}/${avatarId}.${extension}`;
    await env.STORAGE.put(newKey,file.stream(),{httpMetadata:{contentType:file.type}});
  }

  try{
    const statements:D1PreparedStatement[]=[];
    if(hasAvatar&&file instanceof File&&avatarId)statements.push(env.DB.prepare('INSERT INTO file_assets(id,storage_key,original_name,mime_type,size,owner_id,visibility) VALUES(?,?,?,?,?,?,?)').bind(avatarId,newKey,file.name,file.type,file.size,locals.user.id,'private'));
    statements.push(
      env.DB.prepare('UPDATE users SET name=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(name,locals.user.id),
      env.DB.prepare(`INSERT INTO user_profiles(user_id,pronouns,phone,profession,organization,region,bio,extra_info,avatar_asset_id,updated_at)
        VALUES(?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(user_id) DO UPDATE SET pronouns=excluded.pronouns,phone=excluded.phone,
        profession=excluded.profession,organization=excluded.organization,region=excluded.region,
        bio=excluded.bio,extra_info=excluded.extra_info,
        avatar_asset_id=COALESCE(excluded.avatar_asset_id,user_profiles.avatar_asset_id),updated_at=CURRENT_TIMESTAMP`).bind(locals.user.id,...values,avatarId),
      env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'update','profile',locals.user.id,JSON.stringify({avatarChanged:hasAvatar}))
    );
    await env.DB.batch(statements);
  }catch(error){if(newKey)await env.STORAGE.delete(newKey);throw error}

  if(hasAvatar&&previous?.storage_key){
    await env.STORAGE.delete(previous.storage_key);
    if(previous.avatar_asset_id)await env.DB.prepare('DELETE FROM file_assets WHERE id=?').bind(previous.avatar_asset_id).run();
  }
  return redirect(`${safeReturn(form)}?saved=1`,303);
};
