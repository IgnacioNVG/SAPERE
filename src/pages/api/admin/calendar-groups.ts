import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
const value=(form:FormData,key:string,max=1000)=>String(form.get(key)??'').trim().slice(0,max);
export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||locals.user.role!=='admin')return new Response('No autorizado',{status:403});
  const db=env.DB;const form=await request.formData();const action=value(form,'action',30);const groupId=value(form,'groupId',100);
  if(action==='create'){
    const name=value(form,'name',120);if(!name)return new Response('Escribe un nombre para el grupo.',{status:400});const id=crypto.randomUUID();
    await db.batch([
      db.prepare('INSERT INTO calendar_groups(id,name,description,created_by) VALUES(?,?,?,?)').bind(id,name,value(form,'description',1000),locals.user.id),
      db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'create','calendar_group',id,JSON.stringify({name}))
    ]);return redirect(`/admin/calendario/grupos/${id}?saved=1`,303);
  }
  const group=await db.prepare('SELECT id FROM calendar_groups WHERE id=?').bind(groupId).first();if(!group)return new Response('Grupo no encontrado.',{status:404});
  if(action==='archive'){
    await db.batch([db.prepare("UPDATE calendar_groups SET status='archived',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(groupId),db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'archive','calendar_group',groupId,'{}')]);
    return redirect('/admin/calendario?saved=1',303);
  }
  if(action==='update_members'){
    const memberIds=[...new Set(form.getAll('members').map(String))];const statements:D1PreparedStatement[]=[db.prepare('DELETE FROM calendar_group_members WHERE group_id=?').bind(groupId)];
    for(const userId of memberIds){const active=await db.prepare("SELECT 1 ok FROM users WHERE id=? AND status='active'").bind(userId).first();if(active)statements.push(db.prepare('INSERT INTO calendar_group_members(group_id,user_id,added_by) VALUES(?,?,?)').bind(groupId,userId,locals.user.id))}
    statements.push(db.prepare('UPDATE calendar_groups SET updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(groupId));
    statements.push(db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'update_members','calendar_group',groupId,JSON.stringify({members:memberIds.length})));
    await db.batch(statements);return redirect(`/admin/calendario/grupos/${groupId}?saved=1`,303);
  }
  return new Response('Acción no válida.',{status:400});
};
