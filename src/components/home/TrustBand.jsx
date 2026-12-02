import { Car, FileCheck2, Headphones } from 'lucide-react';

const ITEMS = [
  {
    icon: Car,
    title: 'Tu auto, bien cubierto',
    text: 'Coberturas desde responsabilidad civil hasta todo riesgo, adaptadas al uso real de tu vehículo.',
  },
  {
    icon: FileCheck2,
    title: 'Gestiones resueltas',
    text: 'Te acompañamos en la contratación, los pagos, los siniestros y toda la documentación.',
  },
  {
    icon: Headphones,
    title: 'Atención directa',
    text: 'Hablás siempre con tu productor asesor, sin call centers ni respuestas automáticas.',
  },
];

export default function TrustBand() {
  return (
    <div className="relative z-10 mx-auto -mt-6 max-w-6xl px-5 sm:-mt-10">
      <div className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] lg:grid-cols-3">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4 bg-card p-6 sm:p-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-[15px] font-bold text-brand">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
