import type {APIRoute} from 'astro';import {env} from 'cloudflare:workers';import {createStoredZip,type ZipFile} from '../../../../lib/zip';
const esc=(value:unknown)=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const safe=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]+/g,'-').toLowerCase();
const parse=(value:string,fallback:any={})=>{try{return JSON.parse(value)}catch{return fallback}};
const scormScript=`<script>
function findAPI(w){for(var n=0;n<10&&w;n++,w=w.parent){if(w.API)return w.API}return null}
var api=findAPI(window);if(api)api.LMSInitialize('');
function complete(score){if(!api)return;api.LMSSetValue('cmi.core.lesson_status',score===undefined?'completed':score>=60?'passed':'failed');if(score!==undefined)api.LMSSetValue('cmi.core.score.raw',String(score));api.LMSCommit('')}
window.addEventListener('beforeunload',function(){if(api)api.LMSFinish('')});
</script>`;
export const GET:APIRoute=async({params,locals})=>{
  if(!locals.user||!['admin','content_editor'].includes(locals.user.role))return new Response('No autorizado',{status:403});const slug=params.course??'';
  const course=await env.DB.prepare("SELECT * FROM courses WHERE slug=? AND status!='archived'").bind(slug).first<any>();if(!course)return new Response('Curso no encontrado',{status:404});
  const modules=await env.DB.prepare("SELECT * FROM course_modules WHERE course_slug=? AND status!='archived' ORDER BY sort_order").bind(slug).all<any>();const files:ZipFile[]=[];const resources:string[]=[];const organization:string[]=[];const packageData:any={course,modules:[]};
  for(const module of modules.results){
    const lessons=await env.DB.prepare("SELECT * FROM lessons WHERE module_id=? AND status!='archived' ORDER BY sort_order").bind(module.id).all<any>();const moduleData:any={...module,lessons:[]};const items:string[]=[];
    for(const lesson of lessons.results){
      const blocks=await env.DB.prepare('SELECT * FROM content_blocks WHERE lesson_id=? ORDER BY sort_order').bind(lesson.id).all<any>();const config=await env.DB.prepare('SELECT * FROM evaluation_configs WHERE lesson_id=?').bind(lesson.id).first<any>();const questions=await env.DB.prepare('SELECT * FROM evaluation_questions WHERE lesson_id=? ORDER BY sort_order').bind(lesson.id).all<any>();
      const lessonFile='content/'+safe(lesson.id)+'.html';items.push(`<item identifier="ITEM-${esc(lesson.id)}" identifierref="RES-${esc(lesson.id)}"><title>${esc(lesson.title)}</title></item>`);resources.push(`<resource identifier="RES-${esc(lesson.id)}" type="webcontent" adlcp:scormtype="sco" href="${lessonFile}"><file href="${lessonFile}"/></resource>`);
      let content='';const blockData:any[]=[];
      for(const block of blocks.results){const data=parse(block.data_json);blockData.push({...block,data});
        if(block.type==='rich_text')content+=String(data.html??'');
        else if(block.type==='callout')content+=`<blockquote>${esc(data.text)}</blockquote>`;
        else if(block.type==='video')content+=`<p><a href="${esc(data.url)}" target="_blank">▶ ${esc(data.title||'Ver video')}</a></p>`;
        else if(block.type==='embed'&&data.kind==='markmap')content+=`<pre>${esc(data.markdown)}</pre>`;
        else if(block.type==='embed'&&data.kind==='flashcards')content+=`<section class="cards">${(data.cards??[]).map((c:any)=>`<details><summary>${esc(c.front)}</summary><p>${esc(c.back)}</p></details>`).join('')}</section>`;
        else if(block.type==='file'&&data.assetId){const asset=await env.DB.prepare('SELECT * FROM file_assets WHERE id=?').bind(data.assetId).first<any>();if(asset){const object=await env.STORAGE.get(asset.storage_key);if(object){const assetName='assets/'+safe(asset.original_name);files.push({name:assetName,data:new Uint8Array(await object.arrayBuffer())});content+=`<p><a href="../${assetName}" download>↓ ${esc(data.name||asset.original_name)}</a></p>`}}}
      }
      let quiz='';if(config&&questions.results.length){quiz=`<form id="quiz"><h2>${esc(config.kind)}</h2>${questions.results.map((q:any,index:number)=>{const options=parse(q.options_json,[]);return `<fieldset data-correct="${esc(q.correct_json)}"><legend>${index+1}. ${esc(q.prompt)}</legend>${q.question_type==='text'?'<textarea name="q'+index+'" rows="5"></textarea>':options.map((o:string)=>`<label><input type="${q.question_type==='multiple'?'checkbox':'radio'}" name="q${index}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</fieldset>`}).join('')}<button type="submit">Enviar evaluación</button><output></output></form><script>document.getElementById('quiz').addEventListener('submit',function(e){e.preventDefault();var sets=[...this.querySelectorAll('fieldset')],ok=0;sets.forEach(function(s){var a=[...s.querySelectorAll('input:checked')].map(x=>x.value).sort(),c=JSON.parse(s.dataset.correct||'[]').sort();if(JSON.stringify(a)===JSON.stringify(c))ok++});var score=Math.round(ok/sets.length*100);this.querySelector('output').textContent='Resultado: '+score+'%';complete(score)})</script>`}
      const html=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(lesson.title)}</title><style>body{font-family:Arial,sans-serif;max-width:850px;margin:auto;padding:32px;color:#4a4643;line-height:1.65}header{border-bottom:1px solid #ddd;margin-bottom:24px}blockquote,fieldset,.cards details{background:#f4f1eb;border:0;border-radius:12px;padding:16px;margin:12px 0}label{display:block;padding:8px}button{background:#66745f;color:white;border:0;border-radius:99px;padding:12px 18px;font-weight:bold}a{color:#596555}</style>${scormScript}</head><body><header><small>${esc(course.title)}</small><h1>${esc(lesson.title)}</h1></header>${content}${quiz||'<button onclick="complete()">Marcar como completada</button>'}</body></html>`;
      files.push({name:lessonFile,data:html});moduleData.lessons.push({...lesson,blocks:blockData,evaluation:config,questions:questions.results.map((q:any)=>({...q,options:parse(q.options_json,[])}))});
    }
    organization.push(`<item identifier="MOD-${esc(module.id)}"><title>${esc(module.title)}</title>${items.join('')}</item>`);packageData.modules.push(moduleData);
  }
  const manifest=`<?xml version="1.0" encoding="UTF-8"?><manifest identifier="SAPERE-${esc(slug)}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"><metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata><organizations default="ORG-1"><organization identifier="ORG-1"><title>${esc(course.title)}</title>${organization.join('')}</organization></organizations><resources>${resources.join('')}</resources></manifest>`;
  files.push({name:'imsmanifest.xml',data:manifest},{name:'course.json',data:JSON.stringify(packageData,null,2)},{name:'README.txt',data:'Paquete SCORM 1.2 generado por SAPERE. Incluye contenido, evaluaciones configuradas y recursos almacenados. Valide el paquete en el LMS de destino antes de su entrega final.'});
  const zip=createStoredZip(files);await env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES(?,?,?,?,?,?)').bind(crypto.randomUUID(),locals.user.id,'export_scorm','course',slug,JSON.stringify({files:files.length})).run();
  return new Response(zip,{headers:{'Content-Type':'application/zip','Content-Disposition':`attachment; filename="${safe(slug)}-scorm-1.2.zip"`,'Cache-Control':'no-store'}});
};
