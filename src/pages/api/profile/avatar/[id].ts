import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';

export const GET:APIRoute=async({locals,params})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});
  const asset=await env.DB.prepare("SELECT * FROM file_assets WHERE id=? AND owner_id=? AND visibility='private' AND mime_type LIKE 'image/%'").bind(params.id,locals.user.id).first<any>();
  if(!asset)return new Response('No encontrado',{status:404});
  const object=await env.STORAGE.get(asset.storage_key);if(!object)return new Response('No encontrado',{status:404});
  return new Response(object.body,{headers:{'Content-Type':asset.mime_type,'Content-Disposition':'inline','Cache-Control':'private, max-age=300'}});
};
