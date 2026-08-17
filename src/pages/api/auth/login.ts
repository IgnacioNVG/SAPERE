import type {APIRoute} from 'astro';
import {env} from 'cloudflare:workers';
import {hashToken,verifyPassword,createSession} from '../../../lib/auth';
import {learningEvent} from '../../../lib/learning';

export const POST:APIRoute=async({request,cookies,redirect})=>{
  const db=env.DB;const form=await request.formData();
  const email=String(form.get('email')??'').trim().toLowerCase().slice(0,320);
  const password=String(form.get('password')??'');const returnTo=String(form.get('returnTo')??'');
  const ip=request.headers.get('cf-connecting-ip')??request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()??'unknown';
  const rateKey=await hashToken(`${email}|${ip}`);const now=Math.floor(Date.now()/1000);
  const rate=await db.prepare('SELECT attempts,window_started,blocked_until FROM auth_rate_limits WHERE rate_key=?').bind(rateKey).first<any>();
  if(Number(rate?.blocked_until??0)>now)return redirect(`/login?locked=1&returnTo=${encodeURIComponent(returnTo)}`,303);
  const user=await db.prepare("SELECT id,email,name,password_hash,password_salt,password_iterations,role,must_set_password FROM users WHERE email=? AND status='active'").bind(email).first<any>();
  if(user?.must_set_password)return redirect(`/login?activation=1&returnTo=${encodeURIComponent(returnTo)}`,303);
  if(!user||!await verifyPassword(password,user.password_salt,user.password_hash,user.password_iterations)){
    const fresh=!rate||now-Number(rate.window_started)>900;const attempts=fresh?1:Number(rate.attempts??0)+1;const blocked=attempts>=5?now+900:null;
    await db.prepare(`INSERT INTO auth_rate_limits(rate_key,attempts,window_started,blocked_until) VALUES(?,?,?,?)
      ON CONFLICT(rate_key) DO UPDATE SET attempts=excluded.attempts,window_started=excluded.window_started,blocked_until=excluded.blocked_until`).bind(rateKey,attempts,fresh?now:Number(rate.window_started),blocked).run();
    return redirect(`/login?${blocked?'locked=1':'error=1'}&returnTo=${encodeURIComponent(returnTo)}`,303);
  }
  await db.prepare('DELETE FROM auth_rate_limits WHERE rate_key=?').bind(rateKey).run();
  const session=await createSession(db,user.id);
  cookies.set('sapere_session',session.token,{httpOnly:true,secure:new URL(request.url).protocol==='https:',sameSite:'lax',path:'/',expires:new Date(session.expires)});
  await learningEvent(db,user.id,'login',{data:{role:user.role}}).run();
  const safeReturn=returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:(['admin','content_editor'].includes(user.role)?'/admin':'/aula');
  return redirect(safeReturn,303);
};
