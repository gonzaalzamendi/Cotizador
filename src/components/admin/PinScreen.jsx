import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { invokeFunction } from '@/api/apiClient';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function PinScreen({ onAuthenticated }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!pin.trim()) {
      setError('Ingresá tu PIN de acceso.');
      return;
    }
    setLoading(true);
    try {
      const res = await invokeFunction('adminApi', { action: 'verify', pin });
      if (res?.ok) {
        onAuthenticated({ pin, settings: res.settings });
      } else {
        setError(res?.error || 'No pudimos validar el PIN. Intentá nuevamente.');
      }
    } catch {
      setError('No pudimos validar el PIN. Intentá nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-brand px-5 py-12">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(59,110,175,0.55),transparent_70%)]"
      />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-7 shadow-[0_40px_80px_-40px_rgba(5,18,38,0.85)]"
      >
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="w-48" />
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Panel de administración
          </p>
          <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-brand">Ingresá tu PIN</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Acceso exclusivo del productor para gestionar las cotizaciones recibidas.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-pin" className="sr-only">
              PIN de acceso
            </Label>
            <Input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              maxLength={12}
              placeholder="••••"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'pin-error' : undefined}
              className="h-12 text-center text-lg tracking-[0.4em]"
            />
            {error && (
              <p id="pin-error" role="alert" className="text-center text-xs font-medium text-destructive">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" className="h-12 w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Validando...
              </>
            ) : (
              'Ingresar al panel'
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al sitio
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
