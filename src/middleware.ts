import {defineMiddleware} from 'astro:middleware';
import {env} from 'cloudflare:workers';
import {getSessionUser,refreshSession,sessionExpiry,SESSION_DAYS} from './lib/auth';
import {recordError} from './lib/errors';
import {renderErrorDocument} from './lib/error-response';

const adminOnlyPrefixes=[
  '/admin/personas','/admin/errores','/admin/perfil','/admin/soporte','/admin/portabilidad','/admin/reportes','/admin/calendario/grupos',
  '/api/admin/users','/api/admin/reports','/api/admin/export','/api/admin/calendar-groups'
];
const adminOnlyExact=new Set(['/admin/sitio','/admin/sitio/','/api/admin/site']);
const protectedAdminOnly=(path:string)=>adminOnlyExact.has(path)||adminOnlyPrefixes.some(prefix=>path.startsWith(prefix));
const stateChanging=(method:string)=>!['GET','HEAD','OPTIONS'].includes(method.toUpperCase());

function addSecurityHeaders(response:Response,isHttps:boolean){
  const headers=new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('X-Frame-Options','DENY');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Cross-Origin-Opener-Policy','same-origin');
  headers.set('Content-Security-Policy',"default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; img-src 'self' data: blob:; media-src 'self' blob:; frame-src https://www.youtube-nocookie.com; connect-src 'self'; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; form-action 'self'");
  if(isHttps)headers.set('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}

export const onRequest=defineMiddleware(async(context,next)=>{
  const db=env.DB;const url=context.url;const path=url.pathname;context.locals.db=db;
  const forwardedProto=context.request.headers.get('x-forwarded-proto');
  const local=['localhost','127.0.0.1','::1','[::1]'].includes(url.hostname);
  const isHttps=url.protocol==='https:'||forwardedProto==='https';
  if(!local&&!isHttps){const secure=new URL(url);secure.protocol='https:';return context.redirect(secure.toString(),308)}
  try{
    if(stateChanging(context.request.method)){
      const origin=context.request.headers.get('origin');const fetchSite=context.request.headers.get('sec-fetch-site');
      if((origin&&origin!==url.origin)||fetchSite==='cross-site')return new Response('Solicitud rechazada por seguridad.',{status:403});
    }
    const token=context.cookies.get('sapere_session')?.value;
    if(db&&token){
      const session=await getSessionUser(db,token);
      if(session){
        const {session_id,session_expires_at,...user}=session;context.locals.user=user;
        const cookieExpires=sessionExpiry();
        context.cookies.set('sapere_session',token,{httpOnly:true,secure:isHttps,sameSite:'lax',path:'/',expires:cookieExpires});
        if(new Date(session_expires_at).getTime()<Date.now()+1000*60*60*24*(SESSION_DAYS-1))await refreshSession(db,session_id);
      }else context.cookies.delete('sapere_session',{path:'/'});
    }
    if(path==='/login'&&context.request.method==='GET'&&context.locals.user){
      const requested=url.searchParams.get('returnTo')??'';
      const safe=requested.startsWith('/')&&!requested.startsWith('//')?requested:(['admin','content_editor'].includes(context.locals.user.role)?'/admin':'/aula');
      return context.redirect(safe,303);
    }
    if(path.startsWith('/admin')||path.startsWith('/api/admin')){
      if(!context.locals.user)return context.redirect(`/login?returnTo=${encodeURIComponent(path)}`);
      if(!['admin','content_editor'].includes(context.locals.user.role))return new Response('No tienes permisos para acceder.',{status:403});
      if(protectedAdminOnly(path)&&context.locals.user.role!=='admin')return new Response('Esta sección está reservada para administradores.',{status:403});
    }
    if((path.startsWith('/aula')||path.startsWith('/api/journal')||path.startsWith('/api/support')||path.startsWith('/api/evaluations')||path.startsWith('/api/calendar'))&&!context.locals.user)return context.redirect(`/login?returnTo=${encodeURIComponent(path)}`);
    return addSecurityHeaders(await next(),isHttps);
  }catch(error){
    const incident=await recordError(db,error,{source:'middleware',severity:'critical',path,method:context.request.method,userId:context.locals.user?.id,userAgent:context.request.headers.get('user-agent')??undefined});
    return addSecurityHeaders(new Response(renderErrorDocument(incident,path),{status:500,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}}),isHttps);
  }
});
