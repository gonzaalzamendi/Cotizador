import { rpc } from './_lib/db.js';
import { DEFAULT_SETTINGS, hashPin, isPinValid, publicSettings, resolveSettings } from './_lib/appSettings.js';
import { EMAIL_RE, readBody, send } from './_lib/http.js';

const STATUSES = ['pendiente', 'contactado', 'cotizado'];
const PAGE_SIZE = 25;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MIN = 15;

async function getStats() {
  const grouped = (await rpc('srv_quote_stats')) || {};
  const stats = { total: 0, pendiente: 0, contactado: 0, cotizado: 0 };
  for (const [status, count] of Object.entries(grouped)) {
    if (status in stats) stats[status] = Number(count) || 0;
    stats.total += Number(count) || 0;
  }
  return stats;
}

function encodeCursor(item) {
  return Buffer.from(JSON.stringify({ d: item.created_date, i: item.id })).toString('base64url');
}

function decodeCursor(cursor) {
  if (!cursor) return null;
  try {
    const { d, i } = JSON.parse(Buffer.from(String(cursor), 'base64url').toString('utf8'));
    if (typeof d === 'string' && typeof i === 'string') return { d, i };
  } catch {
    /* cursor inválido */
  }
  return null;
}

async function listQuotes({ search, status, cursor }) {
  const term = String(search ?? '').trim().slice(0, 80);
  const st = STATUSES.includes(status) ? status : null;
  const cur = decodeCursor(cursor);
  const rows =
    (await rpc('srv_list_quotes', {
      p_search: term || null,
      p_status: st,
      p_cursor_date: cur?.d ?? null,
      p_cursor_id: cur?.i ?? null,
      p_limit: PAGE_SIZE + 1,
    })) || [];
  const hasMore = rows.length > PAGE_SIZE;
  const items = rows.slice(0, PAGE_SIZE);
  return {
    items,
    has_more: hasMore,
    next_cursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'Método no permitido.' });
  }

  try {
    const body = readBody(req);
    const { action, pin } = body;

    const failures = await rpc('srv_pin_failures_recent', { p_minutes: FAILURE_WINDOW_MIN });
    if (failures >= MAX_FAILURES) {
      return send(res, 429, {
        ok: false,
        error: 'Demasiados intentos fallidos. Esperá unos minutos y volvé a intentar.',
      });
    }

    const settings = await resolveSettings();
    const valid = isPinValid(settings, pin);

    if (!valid) {
      await rpc('srv_pin_failure_add').catch(() => {});
      const error =
        action === 'verify'
          ? 'PIN incorrecto. Verificá e intentá nuevamente.'
          : 'Sesión no autorizada. Volvé a ingresar tu PIN.';
      return send(res, 200, { ok: false, error });
    }

    switch (action) {
      case 'verify':
        return send(res, 200, { ok: true, settings: publicSettings(settings) });

      case 'list': {
        const [page, stats] = await Promise.all([listQuotes(body), getStats()]);
        return send(res, 200, { ok: true, ...page, stats });
      }

      case 'updateStatus': {
        const { id, status } = body;
        if (!id || typeof id !== 'string') return send(res, 400, { ok: false, error: 'Falta la solicitud.' });
        if (!STATUSES.includes(status)) return send(res, 400, { ok: false, error: 'Estado no válido.' });
        const record = await rpc('srv_update_quote', { p_id: id, p: { status } });
        if (!record) return send(res, 404, { ok: false, error: 'La solicitud ya no existe.' });
        return send(res, 200, { ok: true, record, stats: await getStats() });
      }

      case 'saveSettings': {
        const email1 = String(body.notification_email ?? '').trim();
        const email2 = String(body.notification_email_2 ?? '').trim();
        const newPin = String(body.new_pin ?? '').trim();
        if (!email1) return send(res, 400, { ok: false, error: 'Ingresá el correo principal de avisos.' });
        if (!EMAIL_RE.test(email1) || email1.length > 120) {
          return send(res, 400, { ok: false, error: 'Ingresá un correo válido' });
        }
        if (email2 && (!EMAIL_RE.test(email2) || email2.length > 120)) {
          return send(res, 400, { ok: false, error: 'Ingresá un correo válido' });
        }
        if (newPin && (newPin.length < 4 || newPin.length > 12)) {
          return send(res, 400, { ok: false, error: 'El nuevo PIN debe tener entre 4 y 12 caracteres.' });
        }
        const saved = await rpc('srv_save_settings', {
          p_notification_email: email1,
          p_notification_email_2: email2 || null,
          p_pin_hash: newPin ? hashPin(newPin) : null,
          p_default_pin_hash: hashPin(DEFAULT_SETTINGS.admin_pin),
        });
        return send(res, 200, { ok: true, settings: publicSettings({ ...DEFAULT_SETTINGS, ...saved }) });
      }

      default:
        return send(res, 400, { ok: false, error: 'Acción no soportada.' });
    }
  } catch (err) {
    console.error('adminApi', err);
    return send(res, 500, { ok: false, error: 'Ocurrió un error en el servidor. Intentá nuevamente.' });
  }
}
