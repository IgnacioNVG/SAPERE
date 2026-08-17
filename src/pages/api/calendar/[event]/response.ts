import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {canViewCalendarEvent} from '../../../../lib/calendar';
export const POST:APIRoute=async({request,locals,params,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:403});const eventId=String(params.event??'');const form=await request.formData();const response=String(form.get('response')??'');
  if(!['accepted','tentative','declined'].includes(response))return new Response('Respuesta no válida.',{status:400});
  const event=await canViewCalendarEvent(env.DB,locals.user,eventId);if(!event)return new Response('Evento no disponible.',{status:404});
  if(!event.rsvp_enabled||event.status!=='scheduled')return new Response('Este evento no admite confirmaciones.',{status:400});
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO calendar_event_responses(event_id,user_id,response,responded_at) VALUES(?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(event_id,user_id) DO UPDATE SET response=excluded.response,responded_at=CURRENT_TIMESTAMP`).bind(eventId,locals.user.id,response),
    env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'rsvp','calendar_event',eventId,JSON.stringify({response}))
  ]);
  return redirect('/aula/calendario?saved=1',303);
};
