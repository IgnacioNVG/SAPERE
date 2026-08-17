export type AdminStats={publishedCourses:number;activeStudents:number;averageProgress:number;storedResources:number};

export type UserProfile={
  id:string;email:string;name:string;role:string;pronouns:string;phone:string;
  profession:string;organization:string;region:string;bio:string;extraInfo:string;
  avatarAssetId:string|null;activeCourses:number;completedCourses:number;
};

export async function loadAdminStats(db?:D1Database):Promise<AdminStats>{
  const empty={publishedCourses:0,activeStudents:0,averageProgress:0,storedResources:0};
  if(!db)return empty;
  try{
    const [courses,students,progress,resources]=await Promise.all([
      db.prepare("SELECT COUNT(*) value FROM courses WHERE status='published'").first<{value:number}>(),
      db.prepare("SELECT COUNT(*) value FROM users WHERE role='student' AND status='active'").first<{value:number}>(),
      db.prepare(`WITH enrollment_progress AS (
        SELECT e.id,
          COUNT(l.id) AS total,
          SUM(CASE WHEN lp.status IN ('completed','approved') THEN 1 ELSE 0 END) AS done
        FROM enrollments e
        JOIN users u ON u.id=e.user_id AND u.role='student' AND u.status='active'
        JOIN courses c ON c.slug=e.course_slug AND c.status!='archived'
        LEFT JOIN lessons l ON l.course_slug=e.course_slug AND l.status='published' AND l.required=1
        LEFT JOIN lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id
        WHERE e.status IN ('active','completed')
        GROUP BY e.id
      )
      SELECT COALESCE(ROUND(AVG(CASE WHEN total>0 THEN done*100.0/total ELSE 0 END)),0) value FROM enrollment_progress`).first<{value:number}>(),
      db.prepare("SELECT COUNT(*) value FROM file_assets WHERE visibility IN ('course','public')").first<{value:number}>()
    ]);
    return {
      publishedCourses:Number(courses?.value??0),activeStudents:Number(students?.value??0),
      averageProgress:Number(progress?.value??0),storedResources:Number(resources?.value??0)
    };
  }catch{return empty}
}

export async function loadUserProfile(db:D1Database|undefined,userId:string):Promise<UserProfile|undefined>{
  if(!db)return undefined;
  const row=await db.prepare(`SELECT u.id,u.email,u.name,u.role,
    COALESCE(p.pronouns,'') pronouns,COALESCE(p.phone,'') phone,
    COALESCE(p.profession,'') profession,COALESCE(p.organization,'') organization,
    COALESCE(p.region,'') region,COALESCE(p.bio,'') bio,COALESCE(p.extra_info,'') extra_info,
    p.avatar_asset_id,
    COALESCE(SUM(CASE WHEN e.status='active' THEN 1 ELSE 0 END),0) active_courses,
    COALESCE(SUM(CASE WHEN e.status='completed' THEN 1 ELSE 0 END),0) completed_courses
    FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id
    LEFT JOIN enrollments e ON e.user_id=u.id
    WHERE u.id=? GROUP BY u.id`).bind(userId).first<any>();
  if(!row)return undefined;
  return {id:row.id,email:row.email,name:row.name,role:row.role,pronouns:row.pronouns,phone:row.phone,
    profession:row.profession,organization:row.organization,region:row.region,bio:row.bio,
    extraInfo:row.extra_info,avatarAssetId:row.avatar_asset_id,activeCourses:Number(row.active_courses),
    completedCourses:Number(row.completed_courses)};
}

export async function loadUserIdentity(db:D1Database|undefined,userId?:string){
  if(!db||!userId)return undefined;
  return db.prepare(`SELECT u.name,u.email,u.role,p.pronouns,p.avatar_asset_id
    FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE u.id=?`).bind(userId).first<{
      name:string;email:string;role:string;pronouns:string|null;avatar_asset_id:string|null
    }>();
}
