export const BRAND_NAME = 'Organización Alzamendi';
export const BRAND_TAGLINE = 'Asesores en Seguros';
export const WHATSAPP_NUMBER = '5492281500247';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const REPLY_SUBJECT = 'Cotización de Seguro Vehicular - Organización Alzamendi';
export const STATUSES = ['pendiente', 'contactado', 'cotizado'];
export const STATUS_LABELS = { pendiente: 'Pendiente', contactado: 'Contactado', cotizado: 'Cotizado' };
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[\d\s+()-]{8,}$/;

export function whatsappLink(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Solo dígitos; si no empieza con 54 y tiene hasta 10 dígitos, antepone 549. */
export function normalizeWhatsappPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits.startsWith('54') && digits.length <= 10) return `549${digits}`;
  return digits;
}

export function replyMessage({ full_name, brand, model }) {
  return `Hola ${full_name}, te contacto de Organización Alzamendi - Asesores en Seguros en relación a tu solicitud de cotización para tu ${brand} ${model}.`;
}
