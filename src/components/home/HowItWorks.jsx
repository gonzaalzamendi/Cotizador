import { ClipboardList, MessagesSquare } from 'lucide-react';
import SectionHeading from '@/components/home/SectionHeading';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Completás el formulario',
    text: 'Nos contás qué vehículo tenés y si cuenta con GNC y VTV al día. Menos de un minuto.',
  },
  {
    icon: MessagesSquare,
    title: 'Te contactamos',
    text: 'Un asesor analiza tu perfil y te envía las opciones de cobertura con sus precios.',
  },
];

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading eyebrow="Cómo funciona" title="Asegurar tu auto en dos pasos simples" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <article
              key={title}
              className="relative overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_40px_70px_-40px_rgba(13,35,64,0.6)] sm:p-9"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-6 top-3 select-none font-display text-[96px] font-semibold leading-none text-brand/10"
              >
                {i + 1}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-heading text-lg font-bold text-brand">
                <span className="sr-only">Paso {i + 1}: </span>
                {title}
              </h3>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
