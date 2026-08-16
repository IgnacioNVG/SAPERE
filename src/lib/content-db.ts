import { courses as fallbackCourses, type Course, type Module, type Lesson } from '../data/courses';import {env} from 'cloudflare:workers';

const fallback = structuredClone(fallbackCourses);
export const lessonIcon:Record<Lesson['type'],string>={video:'▶',lectura:'◇',actividad:'✎',evaluacion:'✓'};

export function getDb(_locals?:App.Locals):D1Database|undefined { return env.DB; }

type CourseRow={slug:string;title:string;short_title:string;eyebrow:string;description:string;duration:string;level:string;modality:string;accent:Course['accent'];deliverable:string};

export async function loadCourses(db?:D1Database,userId?:string):Promise<Course[]> {
  if(!db)return structuredClone(fallback);
  try{
    const rows=await db.prepare("SELECT * FROM courses WHERE status='published' ORDER BY created_at").all<CourseRow>();
    if(!rows.results.length)return structuredClone(fallback);
    const result:Course[]=[];
    for(const row of rows.results)result.push(await hydrateCourse(db,row,userId));
    return result;
  }catch{return structuredClone(fallback)}
}

export async function loadCourse(db:D1Database|undefined,slug?:string,userId?:string):Promise<Course|undefined>{
  if(!slug)return undefined;
  if(!db)return structuredClone(fallback.find(c=>c.slug===slug));
  try{
    const row=await db.prepare("SELECT * FROM courses WHERE slug=? AND status!='archived'").bind(slug).first<CourseRow>();
    return row?await hydrateCourse(db,row,userId):structuredClone(fallback.find(c=>c.slug===slug));
  }catch{return structuredClone(fallback.find(c=>c.slug===slug))}
}

async function hydrateCourse(db:D1Database,row:CourseRow,userId?:string):Promise<Course>{
  const [moduleRows,itemRows,progressRow]=await Promise.all([
    db.prepare('SELECT * FROM course_modules WHERE course_slug=? AND status!=? ORDER BY sort_order').bind(row.slug,'archived').all<any>(),
    db.prepare('SELECT kind,value FROM course_items WHERE course_slug=? ORDER BY sort_order').bind(row.slug).all<{kind:string;value:string}>(),
    userId?db.prepare(`SELECT COUNT(*) total,SUM(CASE WHEN lp.status='completed' OR lp.status='approved' THEN 1 ELSE 0 END) done FROM lessons l LEFT JOIN enrollments e ON e.course_slug=l.course_slug AND e.user_id=? LEFT JOIN lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id WHERE l.course_slug=?`).bind(userId,row.slug).first<{total:number;done:number}>():Promise.resolve(null)
  ]);
  const modules:Module[]=[];
  for(const moduleRow of moduleRows.results){
    const lessonRows=await db.prepare("SELECT l.*, CASE WHEN lp.status IN ('completed','approved') THEN 1 ELSE 0 END complete FROM lessons l LEFT JOIN enrollments e ON e.course_slug=l.course_slug AND e.user_id=? LEFT JOIN lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id WHERE l.module_id=? AND l.status!='archived' ORDER BY l.sort_order").bind(userId??'',moduleRow.id).all<any>();
    modules.push({title:moduleRow.title,description:moduleRow.description,lessons:lessonRows.results.map(l=>({id:l.id,title:l.title,type:l.type,duration:l.duration,complete:Boolean(l.complete)}))});
  }
  const items=itemRows.results;
  const total=Number(progressRow?.total??0),done=Number(progressRow?.done??0);
  const seeded=fallback.find(c=>c.slug===row.slug);
  return {slug:row.slug,title:row.title,shortTitle:row.short_title,eyebrow:row.eyebrow,description:row.description,duration:row.duration,level:row.level,modality:row.modality,accent:row.accent,progress:total?Math.round(done/total*100):(seeded?.progress??0),students:seeded?.students??'Campus SAPERE',objectives:items.filter(i=>i.kind==='objective').map(i=>i.value),resources:items.filter(i=>i.kind==='resource_label').map(i=>i.value),bibliography:items.filter(i=>i.kind==='bibliography').map(i=>i.value),deliverable:row.deliverable,modules};
}

export async function saveCourseMetadata(db:D1Database,slug:string,input:Record<string,unknown>,actorId:string){
  const allowed=['title','short_title','eyebrow','description','duration','level','modality','status','visibility','passing_score','sequential','deliverable'];
  const entries=Object.entries(input).filter(([key])=>allowed.includes(key));
  if(!entries.length)return;
  const set=entries.map(([key])=>`${key}=?`).join(',');
  await db.prepare(`UPDATE courses SET ${set},updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?`).bind(...entries.map(([,value])=>value),actorId,slug).run();
}

export async function loadLessonBlocks(db:D1Database|undefined,lessonId:string){
  if(!db)return [] as Array<{id:string;type:string;data:Record<string,unknown>}>;
  try{const rows=await db.prepare('SELECT id,type,data_json FROM content_blocks WHERE lesson_id=? ORDER BY sort_order').bind(lessonId).all<{id:string;type:string;data_json:string}>();return rows.results.map(row=>({id:row.id,type:row.type,data:JSON.parse(row.data_json)}))}catch{return []}
}
