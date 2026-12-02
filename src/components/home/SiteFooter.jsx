import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';

export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-brand-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[1.4fr_1fr] sm:py-16">
        <div>
          <BrandLogo className="w-56" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
            Asesoramiento profesional en seguros de vehículos. Comparamos, explicamos y gestionamos tu cobertura de
            principio a fin.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-sm font-bold uppercase tracking-[0.16em] text-white/90">Cotizaciones</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href="#cotizar" className="text-white/70 transition-colors hover:text-white">
                Solicitar cotización
              </a>
            </li>
            <li>
              <a href="#coberturas" className="text-white/70 transition-colors hover:text-white">
                Ver coberturas
              </a>
            </li>
            <li>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-white/40 transition-colors hover:text-white/80"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Acceso administrador
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-6 pb-24 text-xs text-white/50 sm:pb-6">
          © {year} Organización Alzamendi · Asesores en Seguros. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
