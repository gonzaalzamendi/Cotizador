import { createHash, timingSafeEqual } from 'node:crypto';
import { rpc } from './db.js';

export const DEFAULT_SETTINGS = {
  notification_email: 'gonzaloalzamendi5@gmail.com',
  notification_email_2: 'lucas.alzamendi@hotmail.com',
  admin_pin: '1234',
};

export function hashPin(pin) {
  return createHash('sha256').update(String(pin ?? '').trim()).digest('hex');
}

/** Registro más reciente de configuración, o null si todavía no existe. */
export async function getSettingsRecord() {
  return (await rpc('srv_get_settings')) || null;
}

export async function resolveSettings() {
  const record = await getSettingsRecord();
  return { ...DEFAULT_SETTINGS, ...(record || {}) };
}

/** Lo único que se puede mostrar al panel: nunca el PIN. */
export function publicSettings(settings) {
  return {
    notification_email: settings.notification_email || '',
    notification_email_2: settings.notification_email_2 || '',
    admin_pin_set: Boolean(settings.admin_pin_hash || settings.admin_pin),
  };
}

export function isPinValid(settings, pin) {
  const given = String(pin ?? '').trim();
  if (!given) return false;
  const expected = settings.admin_pin_hash || hashPin(settings.admin_pin);
  const a = Buffer.from(hashPin(given), 'hex');
  const b = Buffer.from(expected, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
