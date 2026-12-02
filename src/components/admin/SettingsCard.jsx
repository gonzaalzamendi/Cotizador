import { useState } from 'react';
import { KeyRound, Loader2, Save, Settings } from 'lucide-react';
import { invokeFunction } from '@/api/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { EMAIL_RE } from '@/lib/brand';

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="text-xs font-medium text-destructive">
      {children}
    </p>
  );
}

export default function SettingsCard({ session, onSaved, onUnauthorized }) {
  const { toast } = useToast();
  const [email1, setEmail1] = useState(session.settings?.notification_email || '');
  const [email2, setEmail2] = useState(session.settings?.notification_email_2 || '');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const clear = (k) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = {};
    if (!EMAIL_RE.test(email1.trim())) found.email1 = 'Ingresá un correo válido';
    if (email2.trim() && !EMAIL_RE.test(email2.trim())) found.email2 = 'Ingresá un correo válido';
    if (pin && pin.trim().length < 4) found.pin = 'El PIN debe tener al menos 4 caracteres';
    if (pin && pin !== pin2) found.pin2 = 'Los PIN no coinciden';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const res = await invokeFunction('adminApi', {
        action: 'saveSettings',
        pin: session.pin,
        notification_email: email1.trim(),
        notification_email_2: email2.trim(),
        new_pin: pin.trim(),
      });
      if (!res?.ok) {
        if (res?.error?.startsWith('Sesión no autorizada')) return onUnauthorized(res.error);
        setServerError(res?.error || 'No pudimos guardar la configuración. Intentá nuevamente.');
        return;
      }
      onSaved({ settings: res.settings, pin: pin.trim() || session.pin });
      setPin('');
      setPin2('');
      toast({
        title: 'Configuración guardada',
        description: pin ? 'Los correos y el nuevo PIN ya están activos.' : 'Los nuevos correos de aviso ya están activos.',
      });
    } catch {
      setServerError('No pudimos guardar la configuración. Intentá nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="settings-title"
      className="rounded-2xl border border-border bg-card p-5 shadow-[0_30px_60px_-45px_rgba(13,35,64,0.6)] sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Settings className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="settings-title" className="font-heading text-base font-bold text-brand">
            Configuración
          </h2>
          <p className="text-xs text-muted-foreground">Avisos por email y PIN de acceso</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="set-email1">Correo principal de avisos</Label>
          <Input
            id="set-email1"
            type="email"
            value={email1}
            onChange={(e) => {
              setEmail1(e.target.value);
              clear('email1');
            }}
            aria-invalid={!!errors.email1}
            aria-describedby={errors.email1 ? 'set-email1-error' : undefined}
          />
          <FieldError id="set-email1-error">{errors.email1}</FieldError>
        </div>
        <div className="space-y-2">
          <Label htmlFor="set-email2">
            Segundo correo de avisos <span className="font-normal text-muted-foreground">(opcional)</span>
          </Label>
          <Input
            id="set-email2"
            type="email"
            value={email2}
            onChange={(e) => {
              setEmail2(e.target.value);
              clear('email2');
            }}
            aria-invalid={!!errors.email2}
            aria-describedby={errors.email2 ? 'set-email2-error' : undefined}
          />
          <FieldError id="set-email2-error">{errors.email2}</FieldError>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-brand-soft/60 p-4">
          <p className="flex items-center gap-2 font-heading text-[13px] font-bold text-brand">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Cambiar PIN <span className="font-normal text-muted-foreground">(opcional)</span>
          </p>
          <div className="space-y-2">
            <Label htmlFor="set-pin">Nuevo PIN</Label>
            <Input
              id="set-pin"
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={12}
              placeholder="Mínimo 4 caracteres"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                clear('pin');
              }}
              aria-invalid={!!errors.pin}
              aria-describedby={errors.pin ? 'set-pin-error' : undefined}
            />
            <FieldError id="set-pin-error">{errors.pin}</FieldError>
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-pin2">Confirmá el nuevo PIN</Label>
            <Input
              id="set-pin2"
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={12}
              value={pin2}
              onChange={(e) => {
                setPin2(e.target.value);
                clear('pin2');
              }}
              disabled={!pin}
              aria-invalid={!!errors.pin2}
              aria-describedby={errors.pin2 ? 'set-pin2-error' : undefined}
            />
            <FieldError id="set-pin2-error">{errors.pin2}</FieldError>
          </div>
        </div>

        {serverError && (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
            {serverError}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Guardando...
            </>
          ) : (
            <>
              <Save aria-hidden="true" />
              Guardar configuración
            </>
          )}
        </Button>
      </form>
    </section>
  );
}
