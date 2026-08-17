import type {APIRoute} from 'astro';import {env} from 'cloudflare:workers';
const csv=(value:unknown)=>'"'+String(value??'').replaceAll('"','""')+'"';
export const GET:APIRoute=async({params,locals})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});const slug=params.course??'';
  const rows=await env.DB.prepare(`WITH progress AS (
    SELECT e.id,COUNT(l.id) total,SUM(CASE WHEN lp.status IN ('completed','approved') THEN 1 ELSE 0 END) done
    FROM enrollments e LEFT JOIN lessons l ON l.course_slug=e.course_slug AND l.status='published' AND l.required=1
    LEFT JOIN lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id WHERE e.course_slug=? GROUP BY e.id
  ), eval AS (SELECT enrollment_id,COUNT(*) attempts,ROUND(AVG(score),1) average_score,MAX(submitted_at) last_attempt FROM evaluation_attempts WHERE status='graded' GROUP BY enrollment_id),
  attendance AS (SELECT e.id enrollment_id,COUNT(cs.id) total,SUM(CASE WHEN sa.status IN ('present','justified') THEN 1 ELSE 0 END) met FROM enrollments e LEFT JOIN course_sessions cs ON cs.course_slug=e.course_slug AND cs.required=1 AND cs.status!='cancelled' LEFT JOIN session_attendance sa ON sa.session_id=cs.id AND sa.enrollment_id=e.id WHERE e.course_slug=? GROUP BY e.id),
  journal AS (SELECT enrollment_id,COUNT(*) entries FROM journal_entries GROUP BY enrollment_id)
  SELECT u.name,u.email,e.status,e.enrolled_at,e.completed_at,CASE WHEN p.total>0 THEN ROUND(p.done*100.0/p.total) ELSE 0 END progress,p.done,p.total,COALESCE(ev.attempts,0) attempts,ev.average_score,ev.last_attempt,COALESCE(a.met,0) attendance_met,COALESCE(a.total,0) attendance_total,COALESCE(j.entries,0) journal_entries
  FROM enrollments e JOIN users u ON u.id=e.user_id LEFT JOIN progress p ON p.id=e.id LEFT JOIN eval ev ON ev.enrollment_id=e.id LEFT JOIN attendance a ON a.enrollment_id=e.id LEFT JOIN journal j ON j.enrollment_id=e.id WHERE e.course_slug=? ORDER BY u.name`).bind(slug,slug,slug).all<any>();
  const headers=['Nombre','Correo','Estado','Fecha inscripción','Fecha término','Avance %','Lecciones completadas','Lecciones totales','Intentos evaluación','Puntaje promedio','Última evaluación','Asistencias','Sesiones requeridas','Entradas bitácora'];
  const body=[headers.map(csv).join(','),...rows.results.map((r:any)=>[r.name,r.email,r.status,r.enrolled_at,r.completed_at,r.progress,r.done,r.total,r.attempts,r.average_score,r.last_attempt,r.attendance_met,r.attendance_total,r.journal_entries].map(csv).join(','))].join('\r\n');
  return new Response('\ufeff'+body,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="reporte-${slug}.csv"`,'Cache-Control':'no-store'}});
};
