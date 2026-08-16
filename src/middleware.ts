import {defineMiddleware} from 'astro:middleware';import {env} from 'cloudflare:workers';import {getSessionUser} from './lib/auth';
export const onRequest=defineMiddleware(async(context,next)=>{
  const db=env.DB;const token=context.cookies.get('sapere_session')?.value;
  if(db&&token)context.locals.user=await getSessionUser(db,token)??undefined;
  const path=context.url.pathname;
  if(path.startsWith('/admin')||path.startsWith('/api/admin')){
    if(!context.locals.user)return context.redirect(`/login?returnTo=${encodeURIComponent(path)}`);
    if(!['admin','content_editor'].includes(context.locals.user.role))return new Response('No tienes permisos para acceder.',{status:403});
  }
  if(path.startsWith('/aula')&&!context.locals.user)return context.redirect(`/login?returnTo=${encodeURIComponent(path)}`);
  return next();
});
