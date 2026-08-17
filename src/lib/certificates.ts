export async function ensureCertificateIssue(db:D1Database,enrollmentId:string){
  const existing=await db.prepare('SELECT * FROM certificate_issues WHERE enrollment_id=? AND revoked_at IS NULL').bind(enrollmentId).first<any>();if(existing)return existing;
  const row=await db.prepare(`SELECT e.id,e.status,e.completed_at,e.user_id,c.slug,c.title,cc.enabled,cc.requirement,cc.folio_prefix
    FROM enrollments e JOIN courses c ON c.slug=e.course_slug JOIN course_certificates cc ON cc.course_slug=c.slug WHERE e.id=?`).bind(enrollmentId).first<any>();
  if(!row||!row.enabled||row.status!=='completed')return null;
  const prefix=String(row.folio_prefix||'SAP').replace(/[^A-Z0-9-]/gi,'').toUpperCase()||'SAP';const year=new Date().getFullYear();
  const sequence=await db.prepare('SELECT COUNT(*) total FROM certificate_issues WHERE folio LIKE ?').bind(`${prefix}-${year}-%`).first<any>();
  const folio=`${prefix}-${year}-${String(Number(sequence?.total??0)+1).padStart(5,'0')}`;const code=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  const id=crypto.randomUUID();await db.prepare('INSERT INTO certificate_issues(id,enrollment_id,folio,verification_code) VALUES(?,?,?,?)').bind(id,enrollmentId,folio,code).run();
  return db.prepare('SELECT * FROM certificate_issues WHERE id=?').bind(id).first<any>();
}
