import { rpc } from './_lib/db.js';
import { DEFAULT_SETTINGS, resolveSettings } from './_lib/appSettings.js';
import { buildQuoteEmail, sendEmail } from './_lib/email.js';
import { EMAIL_RE, PHONE_RE, readBody, send } from './_lib/http.js';

const str = (v, max) => String(v ?? '').trim().slice(0, max);
const bool = (v) => v === true || v === 'true';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'Método no permitido.' });
  }

  try {
    const body = readBody(req);

    // 1. Sanitizar
    const data = {
      full_name: str(body.full_name, 120),
      phone: str(body.phone, 40),
      email: str(body.email, 120),
      brand: str(body.brand, 120),
      model: str(body.model, 120),
      year: str(body.year, 10),
      has_gnc: bool(body.has_gnc),
      has_vtv: bool(body.has_vtv),
      message: str(body.message, 1000),
    };

    // 2. Validar
    if (!data.full_name || !data.phone || !data.email || !data.brand || !data.model || !data.year) {
      return send(res, 400, { ok: false, error: 'Faltan datos obligatorios.' });
    }
    if (!EMAIL_RE.test(data.email)) {
      return send(res, 400, { ok: false, error: 'El correo electrónico no es válido.' });
    }
    if (!PHONE_RE.test(data.phone)) {
      return send(res, 400, { ok: false, error: 'El teléfono no es válido.' });
    }

    // 3. Crear el registro
    const record = await rpc('srv_create_quote', { p: data });

    // 4. Destinatarios
    let settings = DEFAULT_SETTINGS;
    try {
      settings = await resolveSettings();
    } catch {
      settings = DEFAULT_SETTINGS;
    }
    const recipients = [...new Set([settings.notification_email, settings.notification_email_2])]
      .map((e) => String(e || '').trim())
      .filter((e) => EMAIL_RE.test(e));

    // 5. Enviar un email por destinatario
    const subject = `🚗 Nueva Solicitud de Cotización - ${data.full_name} (${data.brand} ${data.model})`;
    const html = buildQuoteEmail(data);
    const results = await Promise.allSettled(
      recipients.map((to) => sendEmail({ to, subject, html, fromName: 'Organización Alzamendi' })),
    );

    // 6. Actualizar estado del envío
    const failures = results
      .map((r, i) => (r.status === 'rejected' ? `${recipients[i]}: ${r.reason?.message || r.reason}` : null))
      .filter(Boolean);
    if (recipients.length === 0) failures.push('Sin destinatarios válidos configurados');
    const emailSent = results.some((r) => r.status === 'fulfilled');

    try {
      await rpc('srv_update_quote', {
        p_id: record.id,
        p: { email_sent: emailSent, email_error: failures.join(' | ') },
      });
    } catch (err) {
      console.error('No se pudo registrar el resultado del envío', err);
    }

    // 7. Responder
    return send(res, 200, { ok: true, id: record.id, email_sent: emailSent });
  } catch (err) {
    console.error('submitQuote', err);
    return send(res, 500, { ok: false, error: 'No pudimos registrar tu solicitud. Intentá nuevamente.' });
  }
}
