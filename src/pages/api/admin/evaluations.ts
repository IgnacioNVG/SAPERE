import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {learningEvent,refreshEnrollmentCompletion,scoreToGrade} from '../../../lib/learning';

const value=(form:FormData,key:string,max=8000)=>String(form.get(key)??'').trim().slice(0,max);
const num=(form:FormData,key:string,fallback=0)=>Number(value(form,key))||fallback;
const lines=(form:FormData,key:string)=>value(form,key,20000).split(/\r?\n/).map(line=>line.trim()).filter(Boolean);

export const POST:APIRoute=async({request,locals,redirect})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});
  const form=await request.formData();const action=value(form,'action',40);const lessonId=value(form,'lessonId',100);const db=env.DB;
  const lesson=await db.prepare("SELECT id,course_slug FROM lessons WHERE id=? AND type='evaluacion'").bind(lessonId).first<any>();
  if(!lesson)return new Response('Evaluación inválida',{status:400});
  if(action==='save_config'){
    const kind=['pretest','control','posttest','final'].includes(value(form,'kind'))?value(form,'kind'):'control';
    await db.prepare(`INSERT INTO evaluation_configs(lesson_id,course_slug,kind,instructions,passing_score,max_attempts,show_feedback,randomize_questions,updated_at)
      VALUES(?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(lesson_id) DO UPDATE SET kind=excluded.kind,instructions=excluded.instructions,
      passing_score=excluded.passing_score,max_attempts=excluded.max_attempts,show_feedback=excluded.show_feedback,randomize_questions=excluded.randomize_questions,updated_at=CURRENT_TIMESTAMP`)
      .bind(lessonId,lesson.course_slug,kind,value(form,'instructions'),Math.max(0,Math.min(100,num(form,'passingScore',70))),Math.max(1,Math.min(20,num(form,'maxAttempts',3))),form.has('showFeedback')?1:0,form.has('randomize')?1:0).run();
  }else if(action==='add_question'||action==='update_question'){
    const type=['single','multiple','boolean','text'].includes(value(form,'questionType'))?value(form,'questionType'):'single';
    const options=type==='boolean'?['Verdadero','Falso']:type==='text'?[]:lines(form,'options');
    const correct=type==='text'?[]:lines(form,'correct');
    const id=action==='add_question'?crypto.randomUUID():value(form,'questionId',100);
    if(action==='add_question'){
      const next=await db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 value FROM evaluation_questions WHERE lesson_id=?').bind(lessonId).first<any>();
      await db.prepare('INSERT INTO evaluation_questions(id,lesson_id,prompt,question_type,options_json,correct_json,feedback,rubric,points,sort_order) VALUES(?,?,?,?,?,?,?,?,?,?)')
        .bind(id,lessonId,value(form,'prompt',4000),type,JSON.stringify(options),JSON.stringify(correct),value(form,'feedback',4000),value(form,'rubric',8000),Math.max(.1,num(form,'points',1)),Number(next?.value??0)).run();
    }else{
      await db.prepare('UPDATE evaluation_questions SET prompt=?,question_type=?,options_json=?,correct_json=?,feedback=?,rubric=?,points=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND lesson_id=?')
        .bind(value(form,'prompt',4000),type,JSON.stringify(options),JSON.stringify(correct),value(form,'feedback',4000),value(form,'rubric',8000),Math.max(.1,num(form,'points',1)),id,lessonId).run();
    }
  }else if(action==='delete_question'){
    await db.prepare('DELETE FROM evaluation_questions WHERE id=? AND lesson_id=?').bind(value(form,'questionId',100),lessonId).run();
  }else if(action==='grade_attempt'){
    const attemptId=value(form,'attemptId',100);const score=Math.max(0,Math.min(100,num(form,'score')));const config=await db.prepare(`SELECT ea.enrollment_id,ea.user_id,ec.passing_score,c.grade_scale_min,c.grade_scale_max,c.passing_grade
      FROM evaluation_attempts ea JOIN evaluation_configs ec ON ec.lesson_id=ea.lesson_id JOIN courses c ON c.slug=ec.course_slug WHERE ea.id=? AND ea.lesson_id=?`).bind(attemptId,lessonId).first<any>();
    if(!config)return new Response('Intento no encontrado',{status:404});const passed=score>=Number(config.passing_score);
    const grade=scoreToGrade(score,Number(config.grade_scale_min),Number(config.grade_scale_max),Number(config.passing_grade),Number(config.passing_score));
    await db.batch([
      db.prepare("UPDATE evaluation_attempts SET score=?,grade=?,passed=?,status='graded',reviewer_id=?,reviewer_feedback=?,graded_at=CURRENT_TIMESTAMP WHERE id=?").bind(score,grade,passed?1:0,locals.user.id,value(form,'reviewerFeedback',5000),attemptId),
      db.prepare(`INSERT INTO lesson_progress(enrollment_id,lesson_id,status,score,completed_at,updated_at) VALUES(?,?,?,?,?,CURRENT_TIMESTAMP)
        ON CONFLICT(enrollment_id,lesson_id) DO UPDATE SET status=excluded.status,score=excluded.score,completed_at=excluded.completed_at,updated_at=CURRENT_TIMESTAMP`).bind(config.enrollment_id,lessonId,passed?'approved':'failed',score,passed?new Date().toISOString():null),
      learningEvent(db,config.user_id,'evaluation_graded',{courseSlug:lesson.course_slug,lessonId,data:{attemptId,score,passed}})
    ]);
    await refreshEnrollmentCompletion(db,config.enrollment_id,lesson.course_slug);
  }
  await db.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,action,'evaluation',lessonId,'{}').run();
  return redirect(`/admin/evaluaciones/${lessonId}?saved=1`,303);
};
