import { cn } from '@/lib/utils';

export default function SectionHeading({ eyebrow, title, children, className }) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-brand sm:text-[40px] sm:leading-[1.15]">
        {title}
      </h2>
      {children && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  );
}
