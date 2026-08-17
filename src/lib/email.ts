import type {PasswordPurpose} from './password-access';
import {env} from 'cloudflare:workers';
import {CONTACT_EMAIL} from './site';

type EmailDelivery = 'sent' | 'not_configured' | 'failed';

export async function sendPasswordEmail(
  recipient: {email: string; name: string},
  url: string,
  purpose: PasswordPurpose,
): Promise<EmailDelivery> {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return 'not_configured';
  const activation = purpose === 'activation';
  const subject = activation ? 'Crea tu contraseña para ingresar a SAPERE' : 'Recupera tu contraseña de SAPERE';
  const intro = activation
    ? 'Tu acceso al Campus SAPERE ya fue creado. Para comenzar, define una contraseña personal.'
    : 'Recibimos una solicitud para cambiar tu contraseña del Campus SAPERE.';
  const expiry = activation ? 'Este enlace estará disponible durante 24 horas.' : 'Este enlace estará disponible durante 30 minutos.';
  const html = `<div style="font-family:Arial,sans-serif;color:#4a4643;max-width:560px;margin:auto;padding:32px">
    <div style="font-weight:800;letter-spacing:.12em;color:#66745f">SAPERE</div>
    <h1 style="font-family:Georgia,serif;font-weight:500;font-size:30px">${activation ? 'Bienvenida/o al campus' : 'Cambio de contraseña'}</h1>
    <p>Hola ${escapeHtml(recipient.name)},</p><p>${intro}</p>
    <p style="margin:28px 0"><a href="${escapeHtml(url)}" style="background:#66745f;color:white;text-decoration:none;border-radius:999px;padding:13px 19px;font-weight:700">${activation ? 'Crear mi contraseña' : 'Cambiar mi contraseña'}</a></p>
    <p style="font-size:13px;color:#716b67">${expiry} Si no solicitaste este cambio, puedes ignorar el mensaje.</p>
    <p style="font-size:13px;color:#716b67">¿Necesitas ayuda? Escríbenos a <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
  </div>`;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        from: env.SAPERE_EMAIL_FROM ?? 'SAPERE Campus <onboarding@resend.dev>',
        to: [recipient.email],
        subject,
        html,
        reply_to: CONTACT_EMAIL,
      }),
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}
