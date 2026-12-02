import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LINKS = [
  { href: '#cotizar', label: 'Cotizar' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#coberturas', label: 'Coberturas' },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <a href="#cotizar" className="flex flex-col leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md" onClick={close}>
          <span className="font-heading text-[15px] font-extrabold text-brand">Organización Alzamendi</span>
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Asesores en Seguros
          </span>
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md font-heading text-sm font-semibold text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href="#cotizar">Solicitar cotización</a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="!size-5" aria-hidden="true" /> : <Menu className="!size-5" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open && (
        <div id="menu-movil" className="border-t border-border bg-card md:hidden">
          <nav aria-label="Menú móvil" className="mx-auto flex max-w-6xl flex-col px-5 py-3">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={close}
                className="rounded-lg px-2 py-3 font-heading text-[15px] font-semibold text-brand hover:bg-brand-soft"
              >
                {l.label}
              </a>
            ))}
            <Button asChild className="mt-2 w-full">
              <a href="#cotizar" onClick={close}>
                Solicitar cotización
              </a>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
