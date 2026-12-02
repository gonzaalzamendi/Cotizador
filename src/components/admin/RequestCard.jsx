import moment from 'moment';
import { AlertTriangle, Car, Fuel, Mail, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/admin/StatusBadge';
import { normalizeWhatsappPhone, replyMessage, REPLY_SUBJECT, STATUS_LABELS, STATUSES, whatsappLink } from '@/lib/brand';

export default function RequestCard({ request, onStatusChange, updating }) {
  const r = request;
  const vehicle = [r.brand, r.model, r.year].filter(Boolean).join(' ');
  const mailto = `mailto:${r.email}?subject=${encodeURIComponent(REPLY_SUBJECT)}`;

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="truncate font-heading text-base font-bold text-brand">{r.full_name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Car className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{vehicle}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusBadge status={r.status} />
          <Select value={r.status} onValueChange={(v) => onStatusChange(r, v)} disabled={updating}>
            <SelectTrigger className="h-9 w-[150px] rounded-full text-sm" aria-label={`Cambiar estado de ${r.full_name}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
        <div className="flex min-w-0 items-center gap-2">
          <dt className="sr-only">Teléfono</dt>
          <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dd className="min-w-0 truncate">
            <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="font-medium text-foreground hover:text-brand hover:underline">
              {r.phone}
            </a>
          </dd>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <dt className="sr-only">Correo</dt>
          <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dd className="min-w-0 truncate">
            <a href={`mailto:${r.email}`} className="font-medium text-foreground hover:text-brand hover:underline">
              {r.email}
            </a>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <Fuel className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dt className="text-muted-foreground">GNC:</dt>
          <dd className="font-medium">{r.has_gnc ? 'Sí' : 'No'}</dd>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dt className="text-muted-foreground">VTV al día:</dt>
          <dd className="font-medium">{r.has_vtv ? 'Sí' : 'No'}</dd>
        </div>
      </dl>

      {r.message && (
        <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-brand-soft px-4 py-3 text-sm text-foreground">
          {r.message}
        </p>
      )}

      {r.email_error && (
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="break-words">
            {r.email_sent ? 'Aviso enviado parcialmente. ' : 'No se pudo enviar el aviso por email. '}
            {r.email_error}
          </span>
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Recibida el {moment(r.created_date).format('DD/MM/YYYY · HH:mm')}
        </p>
        <div className="flex gap-2">
          <Button asChild variant="whatsapp" size="sm" className="flex-1 sm:flex-none">
            <a href={whatsappLink(normalizeWhatsappPhone(r.phone), replyMessage(r))} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" />
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="flex-1 sm:flex-none">
            <a href={mailto}>
              <Mail aria-hidden="true" />
              Email
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}
