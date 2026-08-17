import type {APIRoute} from 'astro';import {env} from 'cloudflare:workers';import {refreshEnrollmentCompletion} from '../../../lib/learning';
const value=(form:FormData,key:string)=>String(form.get(key)??'').trim();const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const POST:APIRoute=async({request,locals,redirect})=>{if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});const form=await request.formData();const slug=value(form,'courseSlug');
  const min=Number(value(form,'gradeMin'))||1,max=Number(value(form,'gradeMax'))||7,passing=clamp(Number(value(form,'passingGrade'))||4,min,max);
  await env.DB.prepare(`UPDATE courses SET progress_required=?,passing_score=?,sequential=?,attendance_required=?,grade_scale_min=?,grade_scale_max=?,passing_grade=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?`)
    .bind(clamp(Number(value(form,'progressRequired'))||100,0,100),clamp(Number(value(form,'passingScore'))||70,0,100),form.has('sequential')?1:0,form.has('attendanceRequired')?1:0,min,max,passing,locals.user.id,slug).run();
  const enrollments=await env.DB.prepare("SELECT id FROM enrollments WHERE course_slug=? AND status IN ('active','completed')").bind(slug).all<{id:string}>();for(const enrollment of enrollments.results)await refreshEnrollmentCompletion(env.DB,enrollment.id,slug);
  await env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'update_rules','course',slug,'{}').run();return redirect('/admin/reglas?saved=1',303);
};
