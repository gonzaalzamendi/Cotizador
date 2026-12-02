import { CheckCircle2, Clock, Inbox, PhoneCall } from 'lucide-react';
import { cn } from '@/lib/utils';

const CARDS = [
  { key: 'total', label: 'Solicitudes totales', icon: Inbox, tone: 'bg-brand-soft text-brand' },
  { key: 'pendiente', label: 'Pendientes', icon: Clock, tone: 'bg-amber-50 text-amber-700' },
  { key: 'contactado', label: 'Contactados', icon: PhoneCall, tone: 'bg-sky-50 text-sky-700' },
  { key: 'cotizado', label: 'Cotizados', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
];

export default function StatsRow({ stats, loading }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {CARDS.map(({ key, label, icon: Icon, tone }) => (
        <div
          key={key}
          className="rounded-2xl border border-border bg-card p-4 shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground sm:text-[13px]">{label}</p>
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tone)}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          {loading && !stats ? (
            <div className="mt-3 h-9 w-14 animate-pulse rounded-lg bg-muted" />
          ) : (
            <p className="mt-2 font-display text-3xl font-semibold text-brand sm:text-4xl">{stats?.[key] ?? 0}</p>
          )}
        </div>
      ))}
    </div>
  );
}
