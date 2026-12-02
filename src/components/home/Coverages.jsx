import { ArrowRight, Car, Fuel, Shield, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeading from '@/components/home/SectionHeading';

const COVERAGES = [
  { icon: Shield, title: 'Responsabilidad Civil', text: 'La cobertura obligatoria por daños a terceros, personas y bienes.' },
  { icon: ShieldCheck, title: 'Terceros Completo', text: 'Suma robo, incendio y destrucción total, con opciones de granizo y cristales.' },
  { icon: Car, title: 'Todo Riesgo', text: 'La protección más amplia, con o sin franquicia, para daños propios.' },
  { icon: Fuel, title: 'Equipos de GNC', text: 'Cobertura específica para el equipo de gas y su correcta declaración.' },
  { icon: Truck, title: 'Utilitarios y flotas', text: 'Planes para vehículos de trabajo, comercios y empresas con varias unidades.' },
  { icon: Wrench, title: 'Asistencia mecánica', text: 'Remolque, auxilio en ruta y asistencia las 24 horas en todo el país.' },
];

export default function Coverages() {
  return (
    <section id="coberturas" className="border-y border-border bg-brand-soft py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow="Coberturas" title="Encontrá la protección justa para tu vehículo">
            No todas las coberturas sirven para todos los autos. Te asesoramos según el modelo, el año, el uso y si tu
            vehículo tiene GNC.
          </SectionHeading>
          <Button asChild size="lg" className="self-start lg:self-auto">
            <a href="#cotizar">
              Cotizar mi auto
              <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COVERAGES.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-heading text-base font-bold text-brand">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
