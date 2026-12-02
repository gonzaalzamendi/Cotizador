import { motion } from 'framer-motion';
import { BadgeCheck, Clock, UserCheck } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import QuoteForm from '@/components/home/QuoteForm';

const EASE = [0.22, 1, 0.36, 1];

const BULLETS = [
  { icon: Clock, label: 'Respuesta el mismo día' },
  { icon: UserCheck, label: 'Asesoramiento personalizado' },
  { icon: BadgeCheck, label: 'Sin costo ni compromiso' },
];

export default function HeroSection() {
  return (
    <section id="cotizar" className="relative isolate overflow-hidden bg-brand">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_12%_8%,rgba(59,110,175,0.55),transparent_70%),radial-gradient(55%_50%_at_92%_96%,rgba(20,83,45,0.35),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.14] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_40%_35%,black,transparent_75%)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-14 sm:pb-28 lg:grid-cols-[1.02fr_1fr] lg:gap-16 lg:pb-32 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-col items-center text-center lg:items-start lg:text-left"
        >
          <BrandLogo className="w-72 shadow-[0_30px_60px_-30px_rgba(5,18,38,0.9)] sm:w-80 lg:w-full" />
          <h1 className="sr-only">Organización Alzamendi | Asesores en Seguros</h1>
          <p className="mt-8 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
            Protegé tu auto con la cobertura que realmente necesitás. Completá tus datos y recibí una cotización
            personalizada, comparando las mejores compañías del mercado.
          </p>
          <ul className="mt-8 grid w-full max-w-lg gap-3 text-left sm:grid-cols-1">
            {BULLETS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-[15px] font-medium text-white">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.12 }}
          className="w-full"
        >
          <QuoteForm />
        </motion.div>
      </div>
    </section>
  );
}
