import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BrandLogo from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center">
      <BrandLogo className="w-56" />
      <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Error 404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-brand sm:text-[40px]">
        No encontramos esta página
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Puede que el enlace esté mal escrito o que la página ya no exista.
      </p>
      <Button asChild className="mt-8">
        <Link to="/">
          <ArrowLeft aria-hidden="true" />
          Volver al inicio
        </Link>
      </Button>
    </main>
  );
}
