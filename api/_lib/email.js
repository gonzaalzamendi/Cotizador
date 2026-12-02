export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Solo dígitos; si no empieza con 54 y tiene hasta 10 dígitos, antepone 549. */
export function normalizeWhatsappPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits.startsWith('54') && digits.length <= 10) return `549${digits}`;
  return digits;
}

export function whatsappReplyMessage({ full_name, brand, model }) {
  return `Hola ${full_name}, te contacto de Organización Alzamendi - Asesores en Seguros en relación a tu solicitud de cotización para tu ${brand} ${model}.`;
}

export const REPLY_SUBJECT = 'Cotización de Seguro Vehicular - Organización Alzamendi';

export function buildQuoteEmail(q) {
  const yesNo = (v) => (v ? 'Sí' : 'No');
  const waLink = `https://wa.me/${normalizeWhatsappPhone(q.phone)}?text=${encodeURIComponent(whatsappReplyMessage(q))}`;
  const mailLink = `mailto:${encodeURIComponent(q.email)}?subject=${encodeURIComponent(REPLY_SUBJECT)}`;
  const receivedAt = new Date().toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  const rows = [
    ['Cliente', q.full_name],
    ['Teléfono / WhatsApp', q.phone],
    ['Correo electrónico', q.email],
    ['Vehículo', `${q.brand} ${q.model}`],
    ['Año', q.year],
    ['Tiene GNC', yesNo(q.has_gnc)],
    ['VTV al día', yesNo(q.has_vtv)],
    ['Mensaje', q.message || '—'],
  ]
    .map(
      ([label, value]) => `
          <tr>
            <td style="padding:12px 0;border-bottom:1px solid #eef2f7;color:#64748b;font-size:13px;width:42%;vertical-align:top;">${escapeHtml(label)}</td>
            <td style="padding:12px 0;border-bottom:1px solid #eef2f7;color:#0f2a4a;font-size:14px;font-weight:bold;vertical-align:top;white-space:pre-wrap;">${escapeHtml(value)}</td>
          </tr>`,
    )
    .join('');

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="620" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;background:#ffffff;border-radius:14px;overflow:hidden;">
        <tr><td style="background:#0f2a4a;padding:28px 32px;">
          <div style="color:#ffffff;font-size:22px;font-weight:bold;">Organización Alzamendi</div>
          <div style="color:#9db4d4;font-size:10.5px;letter-spacing:2.2px;font-weight:bold;margin-top:4px;">ASESORES EN SEGUROS</div>
          <div style="color:#ffffff;font-size:17px;margin-top:20px;">🚗 Nueva Solicitud de Cotización</div>
        </td></tr>
        <tr><td style="padding:28px 32px 8px;">
          <p style="margin:0 0 12px;color:#334155;font-size:14px;line-height:1.6;">Ingresó una nueva solicitud desde el sitio web. Estos son los datos del cliente:</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
          </table>
        </td></tr>
        <tr><td style="padding:20px 32px 28px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="padding:0 10px 10px 0;"><a href="${escapeHtml(waLink)}" style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 20px;border-radius:999px;">Responder por WhatsApp</a></td>
            <td style="padding:0 0 10px 0;"><a href="${escapeHtml(mailLink)}" style="display:inline-block;background:#0f2a4a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 20px;border-radius:999px;">Responder por Email</a></td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#f8fafc;padding:16px 32px;color:#64748b;font-size:12px;border-top:1px solid #eef2f7;">
          Solicitud recibida el ${escapeHtml(receivedAt)} · Organización Alzamendi · Asesores en Seguros
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/**
 * Envío de emails. Prioridad:
 * 1) Gmail (SMTP) si están GMAIL_USER y GMAIL_APP_PASSWORD: envía desde esa cuenta a cualquier casilla.
 * 2) Resend si está RESEND_API_KEY.
 */
let gmailTransport;

async function sendWithGmail({ to, subject, html, fromName }) {
  if (!gmailTransport) {
    const { default: nodemailer } = await import('nodemailer');
    gmailTransport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, '') },
    });
  }
  try {
    await gmailTransport.sendMail({ from: `"${fromName}" <${process.env.GMAIL_USER}>`, to, subject, html });
  } catch (err) {
    if (err?.code === 'EAUTH') {
      throw new Error('Gmail rechazó el usuario o la contraseña de aplicación (revisá GMAIL_USER y GMAIL_APP_PASSWORD)');
    }
    throw new Error(err?.message || 'Error al enviar por Gmail');
  }
}

async function sendWithResend({ to, subject, html, fromName }) {
  const fromAddress = process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `${fromName} <${fromAddress}>`, to: [to], subject, html }),
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      detail = data.message || data.error || detail;
    } catch {
      /* sin cuerpo JSON */
    }
    throw new Error(detail);
  }
}

export async function sendEmail(params) {
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) return sendWithGmail(params);
  if (process.env.RESEND_API_KEY) return sendWithResend(params);
  throw new Error('No hay un servicio de email configurado (faltan GMAIL_USER y GMAIL_APP_PASSWORD en Vercel)');
}
