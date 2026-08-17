import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {ensureEnrollment,learningEvent,refreshEnrollmentCompletion,scoreToGrade,lessonAccess} from '../../../lib/learning';

const asArray=(value:unknown)=>Array.isArray(value)?value.map(String):[];
export const POST:APIRoute=async({request,locals,params,redirect})=>{
  if(!locals.user)return new Response('No autorizado',{status:401});
  const lessonId=params.lesson??'';const db=env.DB;
  const lesson=await db.prepare(`SELECT l.id,l.course_slug,l.status,c.status course_status,c.grade_scale_min,c.grade_scale_max,c.passing_grade,c.passing_score,
    ec.kind,ec.passing_score evaluation_passing_score,ec.max_attempts
    FROM lessons l JOIN courses c ON c.slug=l.course_slug JOIN evaluation_configs ec ON ec.lesson_id=l.id
    WHERE l.id=? AND l.type='evaluacion'`).bind(lessonId).first<any>();
  if(!lesson||lesson.status==='archived'||lesson.course_status==='archived')return new Response('Evaluación no disponible',{status:404});
  if(locals.user.role==='student'){const access=await lessonAccess(db,locals.user.id,lesson.course_slug,lessonId);if(!access.allowed)return new Response(access.reason,{status:403})}
  const questions=await db.prepare('SELECT * FROM evaluation_questions WHERE lesson_id=? ORDER BY sort_order').bind(lessonId).all<any>();
  if(!questions.results.length)return new Response('Esta evaluación todavía no tiene preguntas.',{status:409});
  const enrollment=await ensureEnrollment(db,locals.user.id,lesson.course_slug);
  const count=await db.prepare('SELECT COUNT(*) total FROM evaluation_attempts WHERE enrollment_id=? AND lesson_id=?').bind(enrollment.id,lessonId).first<{total:number}>();
  const attemptNumber=Number(count?.total??0)+1;const maxAttempts=Math.max(1,Number(lesson.max_attempts??3));
  if(attemptNumber>maxAttempts)return redirect(`/aula/${lesson.course_slug}/${lessonId}?attempts=exhausted`,303);
  const form=await request.formData();const answers:Record<string,string|string[]>={};let earned=0,total=0;let manual=false;
  for(const question of questions.results){
    const key=`q_${question.id}`;const answer=question.question_type==='multiple'?form.getAll(key).map(String):String(form.get(key)??'').trim();
    answers[question.id]=answer;const points=Math.max(0,Number(question.points??1));total+=points;
    if(question.question_type==='text'){manual=true;continue}
    const correct=asArray(JSON.parse(question.correct_json||'[]'));
    const submitted=Array.isArray(answer)?answer.map(String).sort():[String(answer)];
    if(JSON.stringify(submitted.sort())===JSON.stringify(correct.sort()))earned+=points;
  }
  const score=total>0?Number((earned/total*100).toFixed(2)):0;const passing=Number(lesson.evaluation_passing_score??lesson.passing_score??70);
  const passed=manual?null:score>=passing;const grade=manual?null:scoreToGrade(score,Number(lesson.grade_scale_min??1),Number(lesson.grade_scale_max??7),Number(lesson.passing_grade??4),passing);
  const attemptId=crypto.randomUUID();
  await db.batch([
    db.prepare(`INSERT INTO evaluation_attempts(id,enrollment_id,lesson_id,user_id,attempt_number,answers_json,score,grade,passed,status)
      VALUES(?,?,?,?,?,?,?,?,?,?)`).bind(attemptId,enrollment.id,lessonId,locals.user.id,attemptNumber,JSON.stringify(answers),manual?null:score,grade,passed===null?null:passed?1:0,manual?'pending_review':'graded'),
    db.prepare(`INSERT INTO lesson_progress(enrollment_id,lesson_id,status,score,completed_at,updated_at) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)
      ON CONFLICT(enrollment_id,lesson_id) DO UPDATE SET status=excluded.status,score=excluded.score,completed_at=excluded.completed_at,updated_at=CURRENT_TIMESTAMP`)
      .bind(enrollment.id,lessonId,manual?'submitted':passed?'approved':'failed',manual?null:score,passed?new Date().toISOString():null),
    learningEvent(db,locals.user.id,'evaluation_submitted',{courseSlug:lesson.course_slug,lessonId,data:{attemptNumber,status:manual?'pending_review':passed?'approved':'failed',score:manual?null:score}})
  ]);
  if(!manual)await refreshEnrollmentCompletion(db,enrollment.id,lesson.course_slug);
  return redirect(`/aula/${lesson.course_slug}/${lessonId}?attempt=${attemptId}`,303);
};
