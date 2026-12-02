import { STATUS_LABELS } from '@/lib/brand';
import { cn } from '@/lib/utils';

const TONES = {
  pendiente: 'bg-amber-50 text-amber-800 ring-amber-200',
  contactado: 'bg-sky-50 text-sky-800 ring-sky-200',
  cotizado: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 font-heading text-xs font-bold ring-1 ring-inset',
        TONES[status] || 'bg-muted text-muted-foreground ring-border',
      )}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
