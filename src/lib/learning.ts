export async function ensureEnrollment(db:D1Database,userId:string,courseSlug:string){
  let enrollment=await db.prepare("SELECT id,status FROM enrollments WHERE user_id=? AND course_slug=?").bind(userId,courseSlug).first<{id:string;status:string}>();
  if(!enrollment){
    const id=crypto.randomUUID();
    await db.prepare("INSERT INTO enrollments(id,user_id,course_slug,status) VALUES(?,?,?,'active')").bind(id,userId,courseSlug).run();
    enrollment={id,status:'active'};
  }
  return enrollment;
}

export function learningEvent(db:D1Database,userId:string|null,eventType:string,input:{courseSlug?:string|null;lessonId?:string|null;data?:unknown}={}){
  return db.prepare('INSERT INTO learning_events(id,user_id,course_slug,lesson_id,event_type,data_json) VALUES(?,?,?,?,?,?)')
    .bind(crypto.randomUUID(),userId,input.courseSlug??null,input.lessonId??null,eventType,JSON.stringify(input.data??{}));
}

export async function refreshEnrollmentCompletion(db:D1Database,enrollmentId:string,courseSlug:string){
  const course=await db.prepare('SELECT progress_required,passing_score,attendance_required FROM courses WHERE slug=?').bind(courseSlug).first<any>();
  const progress=await db.prepare(`SELECT COUNT(*) total,
    SUM(CASE WHEN lp.status IN ('completed','approved') THEN 1 ELSE 0 END) done
    FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.enrollment_id=?
    WHERE l.course_slug=? AND l.status='published' AND l.required=1`).bind(enrollmentId,courseSlug).first<any>();
  const evaluations=await db.prepare(`SELECT COUNT(*) total,
    SUM(CASE WHEN lp.status='approved' AND COALESCE(lp.score,0)>=COALESCE(ec.passing_score,?) THEN 1 ELSE 0 END) passed
    FROM lessons l LEFT JOIN evaluation_configs ec ON ec.lesson_id=l.id
    LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.enrollment_id=?
    WHERE l.course_slug=? AND l.status='published' AND l.required=1 AND l.type='evaluacion'`)
    .bind(Number(course?.passing_score??70),enrollmentId,courseSlug).first<any>();
  const attendance=await db.prepare(`SELECT COUNT(*) total,SUM(CASE WHEN sa.status IN ('present','justified') THEN 1 ELSE 0 END) met
    FROM course_sessions cs LEFT JOIN session_attendance sa ON sa.session_id=cs.id AND sa.enrollment_id=?
    WHERE cs.course_slug=? AND cs.required=1 AND cs.status!='cancelled'`).bind(enrollmentId,courseSlug).first<any>();
  const percent=Number(progress?.total)>0?Math.round(Number(progress.done??0)/Number(progress.total)*100):0;
  const evalOk=Number(evaluations?.total??0)===0||Number(evaluations?.passed??0)>=Number(evaluations?.total??0);
  const attendanceOk=!Number(course?.attendance_required)||Number(attendance?.total??0)===0||Number(attendance?.met??0)>=Number(attendance?.total??0);
  const complete=percent>=Number(course?.progress_required??100)&&evalOk&&attendanceOk;
  await db.prepare(`UPDATE enrollments SET status=?,completed_at=CASE WHEN ?=1 THEN COALESCE(completed_at,CURRENT_TIMESTAMP) ELSE NULL END WHERE id=?`)
    .bind(complete?'completed':'active',complete?1:0,enrollmentId).run();
  return {complete,percent,evalOk,attendanceOk};
}

export function scoreToGrade(score:number,min=1,max=7,passingGrade=4,passingScore=60){
  const bounded=Math.max(0,Math.min(100,score));
  if(bounded<=passingScore)return Number((min+(passingGrade-min)*(bounded/Math.max(1,passingScore))).toFixed(1));
  return Number((passingGrade+(max-passingGrade)*((bounded-passingScore)/Math.max(1,100-passingScore))).toFixed(1));
}

export async function lessonAccess(db:D1Database,userId:string,courseSlug:string,lessonId:string){
  const course=await db.prepare('SELECT sequential FROM courses WHERE slug=?').bind(courseSlug).first<{sequential:number}>();
  if(!course?.sequential)return {allowed:true,reason:''};
  const lessons=await db.prepare(`SELECT l.id,l.required,COALESCE(lp.status,'available') progress_status
    FROM lessons l JOIN course_modules m ON m.id=l.module_id
    LEFT JOIN enrollments e ON e.course_slug=l.course_slug AND e.user_id=?
    LEFT JOIN lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id
    WHERE l.course_slug=? AND l.status='published' AND m.status='published'
    ORDER BY m.sort_order,l.sort_order`).bind(userId,courseSlug).all<any>();
  const index=lessons.results.findIndex(row=>row.id===lessonId);
  if(index<=0)return {allowed:true,reason:''};
  const previous=lessons.results.slice(0,index).filter(row=>row.required);
  const pending=previous.find(row=>!['completed','approved'].includes(row.progress_status));
  return pending?{allowed:false,reason:'Completa las lecciones requeridas anteriores para continuar.',pendingLessonId:pending.id}:{allowed:true,reason:''};
}
