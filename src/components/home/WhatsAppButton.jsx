import { MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER, whatsappLink } from '@/lib/brand';

export default function WhatsAppButton() {
  return (
    <a
      href={whatsappLink(WHATSAPP_NUMBER, 'Hola, quiero hacer una consulta sobre un seguro de vehículo.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactanos por WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-whatsapp px-5 font-heading text-sm font-bold text-white shadow-[0_18px_40px_-16px_rgba(22,101,52,0.9)] transition-all hover:scale-105 hover:bg-whatsapp-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      Contactanos
    </a>
  );
}
