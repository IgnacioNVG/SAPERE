import {publicErrorLog, SUPPORT_EMAIL, type ErrorIncident} from './errors';

const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

export function renderErrorDocument(incident: ErrorIncident, path: string) {
  const log = publicErrorLog(incident.code, incident.occurredAt, path);
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Incidente ${incident.code}`)}&body=${encodeURIComponent(`Hola, necesito ayuda con este incidente de SAPERE:\n\n${log}`)}`;
  const safeLog = escapeHtml(log);
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="theme-color" content="#8fa382"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>No pudimos cargar esta página | SAPERE</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#f5f3ee;color:#4a4643;font-family:Inter,ui-sans-serif,system-ui,sans-serif;display:grid;place-items:center;padding:24px}.card{width:min(680px,100%);background:white;border:1px solid rgba(74,70,67,.09);border-radius:28px;padding:clamp(28px,6vw,58px);box-shadow:0 24px 70px rgba(74,70,67,.08)}.brand{display:flex;align-items:center;gap:12px;color:#4a4643;text-decoration:none;font-weight:850;letter-spacing:.08em}.brand img{width:44px;height:44px}.eyebrow{display:block;color:#75836d;font-size:11px;font-weight:850;letter-spacing:.15em;text-transform:uppercase;margin-top:38px}h1{font-family:Georgia,serif;font-size:clamp(34px,7vw,54px);line-height:1.02;margin:10px 0 18px;font-weight:500}p{color:#716b67;line-height:1.7;margin:0}.actions{display:flex;flex-wrap:wrap;gap:10px;margin:28px 0}.button{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;padding:13px 18px;text-decoration:none;font:800 12px/1 system-ui;cursor:pointer;background:#66745f;color:white}.button.secondary{background:#eeeae4;color:#4a4643}.incident{background:#f6f5f1;border-radius:17px;padding:18px}.incident small{display:block;color:#8a837e;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin-bottom:9px}.incident code{white-space:pre-wrap;font:600 12px/1.65 ui-monospace,SFMono-Regular,Consolas,monospace;color:#5d5854}.support{margin-top:18px;font-size:12px}.support a{color:#56634f;font-weight:800}</style></head>
<body><main class="card"><a class="brand" href="/"><img src="/favicon.svg" alt=""><span>SAPERE</span></a><span class="eyebrow">El resto del sitio sigue disponible</span><h1>Algo no salió como esperábamos.</h1><p>El problema quedó registrado. Puedes volver a intentar o enviarnos el código para que el equipo lo revise.</p><div class="actions"><button class="button" onclick="location.reload()">Volver a intentar</button><a class="button secondary" href="/">Ir al inicio</a><a class="button secondary" href="${escapeHtml(mailto)}">Enviar a soporte</a></div><section class="incident"><small>Registro para soporte</small><code id="error-log">${safeLog}</code><div class="actions"><button class="button secondary" id="copy-log">Copiar registro</button></div></section><p class="support">Soporte: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p></main><script>document.getElementById('copy-log').addEventListener('click',async function(){await navigator.clipboard.writeText(document.getElementById('error-log').textContent);this.textContent='Registro copiado';});</script></body></html>`;
}
