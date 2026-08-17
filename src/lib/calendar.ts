export type CalendarEntry={
  id:string;
  source:'calendar'|'session';
  title:string;
  description:string;
  kind:string;
  startsAt:string;
  endsAt:string;
  allDay:boolean;
  timezone:string;
  location:string;
  meetingUrl:string;
  courseLabel:string;
  color:string;
  status:string;
  audienceLabel:string;
  rsvpEnabled:boolean;
  response:string;
  canManage:boolean;
};

type Viewer={id:string;role:AppRole};

const audienceLabelSql=`(
  SELECT GROUP_CONCAT(label,' · ') FROM (
    SELECT CASE t.target_type
      WHEN 'all' THEN '@todos'
      WHEN 'user' THEN '@' || COALESCE((SELECT name FROM users WHERE id=t.target_id),'persona')
      WHEN 'course' THEN '@curso:' || COALESCE((SELECT short_title FROM courses WHERE slug=t.target_id),'curso')
      WHEN 'group' THEN '@grupo:' || COALESCE((SELECT name FROM calendar_groups WHERE id=t.target_id),'grupo')
      WHEN 'role' THEN CASE t.target_id WHEN 'student' THEN '@rol:estudiantes' WHEN 'content_editor' THEN '@rol:editoras' WHEN 'admin' THEN '@rol:administración' ELSE '@rol:' || t.target_id END
    END label
    FROM calendar_event_targets t WHERE t.event_id=ce.id ORDER BY t.target_type,t.target_id
  ) labels
)`;

export async function loadCalendarEntries(db:D1Database,viewer:Viewer,from:string,to:string,includeAllManaged=false):Promise<CalendarEntry[]>{
  const adminView=includeAllManaged&&viewer.role==='admin';
  const visibility=adminView?'1=1':`(
    ce.created_by=? OR EXISTS(
      SELECT 1 FROM calendar_event_targets target WHERE target.event_id=ce.id AND (
        target.target_type='all'
        OR (target.target_type='user' AND target.target_id=?)
        OR (target.target_type='role' AND target.target_id=?)
        OR (target.target_type='course' AND EXISTS(SELECT 1 FROM enrollments e WHERE e.user_id=? AND e.course_slug=target.target_id AND e.status IN ('active','completed')))
        OR (target.target_type='group' AND EXISTS(SELECT 1 FROM calendar_group_members gm JOIN calendar_groups cg ON cg.id=gm.group_id AND cg.status='active' WHERE gm.user_id=? AND gm.group_id=target.target_id))
      )
    )
  )`;
  const bindings=adminView?[to,from]:[viewer.id,viewer.id,viewer.role,viewer.id,viewer.id,to,from];
  const events=await db.prepare(`SELECT ce.*,COALESCE(c.short_title,'') course_label,COALESCE(cer.response,'') response,${audienceLabelSql} audience_label
    FROM calendar_events ce LEFT JOIN courses c ON c.slug=ce.context_course_slug
    LEFT JOIN calendar_event_responses cer ON cer.event_id=ce.id AND cer.user_id=?
    WHERE ${visibility} AND ce.starts_at<? AND ce.ends_at>=? ORDER BY ce.starts_at`)
    .bind(viewer.id,...bindings).all<any>();
  const normalized=events.results.map((row:any):CalendarEntry=>({
    id:row.id,source:'calendar',title:row.title,description:row.description,kind:row.kind,startsAt:row.starts_at,endsAt:row.ends_at,
    allDay:Boolean(row.all_day),timezone:row.timezone||'America/Santiago',location:row.location,meetingUrl:row.meeting_url,
    courseLabel:row.course_label,color:row.color,status:row.status,audienceLabel:row.audience_label||'',rsvpEnabled:Boolean(row.rsvp_enabled),
    response:row.response||'',canManage:viewer.role==='admin'||row.created_by===viewer.id
  }));
  if(includeAllManaged)return normalized;
  const sessions=await db.prepare(`SELECT cs.*,c.short_title course_label,COALESCE(sa.status,'pending') response
    FROM enrollments e JOIN course_sessions cs ON cs.course_slug=e.course_slug JOIN courses c ON c.slug=e.course_slug
    LEFT JOIN session_attendance sa ON sa.session_id=cs.id AND sa.enrollment_id=e.id
    WHERE e.user_id=? AND e.status IN ('active','completed') AND cs.status!='cancelled' AND cs.starts_at<? AND cs.ends_at>=? ORDER BY cs.starts_at`)
    .bind(viewer.id,to,from).all<any>();
  normalized.push(...sessions.results.map((row:any):CalendarEntry=>({
    id:row.id,source:'session',title:row.title,description:row.notes||'',kind:'session',startsAt:row.starts_at,endsAt:row.ends_at,
    allDay:false,timezone:'America/Santiago',location:row.location||'',meetingUrl:row.meeting_url||'',courseLabel:row.course_label||'',
    color:'sage',status:row.status,audienceLabel:`@curso:${row.course_label}`,rsvpEnabled:false,response:row.response||'',canManage:false
  })));
  return normalized.sort((a,b)=>a.startsAt.localeCompare(b.startsAt));
}

export async function canViewCalendarEvent(db:D1Database,viewer:Viewer,eventId:string){
  if(viewer.role==='admin')return db.prepare('SELECT id,rsvp_enabled,status FROM calendar_events WHERE id=?').bind(eventId).first<any>();
  return db.prepare(`SELECT ce.id,ce.rsvp_enabled,ce.status FROM calendar_events ce WHERE ce.id=? AND (
    ce.created_by=? OR EXISTS(
      SELECT 1 FROM calendar_event_targets target WHERE target.event_id=ce.id AND (
        target.target_type='all'
        OR (target.target_type='user' AND target.target_id=?)
        OR (target.target_type='role' AND target.target_id=?)
        OR (target.target_type='course' AND EXISTS(SELECT 1 FROM enrollments e WHERE e.user_id=? AND e.course_slug=target.target_id AND e.status IN ('active','completed')))
        OR (target.target_type='group' AND EXISTS(SELECT 1 FROM calendar_group_members gm JOIN calendar_groups cg ON cg.id=gm.group_id AND cg.status='active' WHERE gm.user_id=? AND gm.group_id=target.target_id))
      )
    )
  )`).bind(eventId,viewer.id,viewer.id,viewer.role,viewer.id,viewer.id).first<any>();
}

export const wallDate=(value:string)=>new Date(`${value.slice(0,19)}Z`);
export const formatCalendarDate=(value:string,allDay=false)=>new Intl.DateTimeFormat('es-CL',allDay?{dateStyle:'long',timeZone:'UTC'}:{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(wallDate(value));
export const toDateTimeInput=(value:string)=>value.slice(0,16);

export function monthBounds(input:string|null){
  const match=/^(\d{4})-(\d{2})$/.exec(input??'');const now=new Date();const year=match?Number(match[1]):now.getFullYear();const month=match?Number(match[2])-1:now.getMonth();
  const start=new Date(Date.UTC(year,month,1));const end=new Date(Date.UTC(year,month+1,1));
  const iso=(date:Date)=>date.toISOString().slice(0,16);
  return {year,month,key:`${year}-${String(month+1).padStart(2,'0')}`,from:iso(start),to:iso(end),start,end};
}
