import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { track } from '@vercel/analytics';
import { invokeFunction } from '@/api/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EMAIL_RE, PHONE_RE } from '@/lib/brand';
import { cn } from '@/lib/utils';

const BRANDS = [
  'Volkswagen', 'Chevrolet', 'Ford', 'Fiat', 'Renault', 'Peugeot', 'Toyota', 'Citroën', 'Jeep', 'Nissan',
  'Honda', 'Hyundai', 'Kia', 'Suzuki', 'Audi', 'BMW', 'Mercedes-Benz', 'Chery', 'RAM', 'Otra marca',
];

const EMPTY = {
  full_name: '',
  phone: '',
  email: '',
  brand: '',
  model: '',
  year: '',
  has_gnc: null,
  has_vtv: null,
  message: '',
};

function validate(v) {
  const e = {};
  if (!v.full_name.trim()) e.full_name = 'Ingresá tu nombre y apellido';
  if (!PHONE_RE.test(v.phone.trim())) e.phone = 'Ingresá un teléfono válido';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Ingresá un correo válido';
  if (!v.brand.trim()) e.brand = 'Indicá la marca del vehículo';
  if (!v.model.trim()) e.model = 'Indicá el modelo del vehículo';
  if (!v.year) e.year = 'Seleccioná el año';
  if (v.has_gnc === null) e.has_gnc = 'Indicá si el vehículo tiene GNC';
  if (v.has_vtv === null) e.has_vtv = 'Indicá si tenés la VTV al día';
  return e;
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="text-xs font-medium text-destructive">
      {children}
    </p>
  );
}

function YesNo({ name, label, value, onChange, error }) {
  const errorId = `${name}-error`;
  const opts = [
    { v: true, label: 'Sí' },
    { v: false, label: 'No' },
  ];
  return (
    <fieldset className="space-y-2" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 font-heading text-[13px] font-semibold text-foreground">
        {label} <span className="text-destructive">*</span>
      </legend>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
        {opts.map((o, i) => {
          const active = value === o.v;
          return (
            <button
              key={o.label}
              id={i === 0 ? `field-${name}` : undefined}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.v)}
              className={cn(
                'h-11 rounded-xl border font-heading text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                active
                  ? 'border-brand bg-brand text-primary-foreground shadow-[0_12px_24px_-14px_rgba(13,35,64,0.8)]'
                  : 'border-input bg-card text-foreground hover:border-brand',
                error && !active && 'border-destructive/60',
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </fieldset>
  );
}

export default function QuoteForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  const years = useMemo(() => {
    const max = new Date().getFullYear() + 1;
    return Array.from({ length: max - 1980 + 1 }, (_, i) => String(max - i));
  }, []);

  const set = (field) => (value) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };
  const onInput = (field) => (e) => set(field)(e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`field-${first}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await invokeFunction('submitQuote', values);
      if (!res?.ok) {
        setServerError(res?.error || 'No pudimos enviar tu solicitud. Intentá nuevamente.');
        return;
      }
      try {
        track('quote_request_submitted', { brand: values.brand, has_gnc: values.has_gnc });
      } catch {
        /* la analítica nunca debe romper el envío */
      }
      setSuccess(true);
    } catch {
      setServerError('No pudimos enviar tu solicitud. Intentá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setServerError('');
    setSuccess(false);
  };

  const describedBy = (f) => (errors[f] ? `${f}-error` : undefined);

  return (
    <div className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-[0_40px_80px_-40px_rgba(5,18,38,0.85)] sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center py-10 text-center"
            role="status"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-whatsapp/10 ring-8 ring-whatsapp/5">
              <CheckCircle2 className="h-10 w-10 text-whatsapp" aria-hidden="true" />
            </div>
            <h2 className="mt-6 font-heading text-[22px] font-extrabold text-brand">¡Solicitud enviada con éxito!</h2>
            <p className="mt-2 max-w-xs text-[15px] text-muted-foreground">
              Nos pondremos en contacto contigo a la brevedad.
            </p>
            <Button variant="outline" className="mt-8" onClick={reset}>
              Enviar otra solicitud
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <div>
              <h2 className="font-heading text-[20px] font-extrabold text-brand sm:text-[22px]">Solicitá tu cotización</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Completá tus datos y te contactamos a la brevedad. Es gratis y sin compromiso.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="field-full_name">
                Nombre y apellido <span className="text-destructive">*</span>
              </Label>
              <Input
                id="field-full_name"
                autoComplete="name"
                placeholder="Ej: Juan Pérez"
                value={values.full_name}
                onChange={onInput('full_name')}
                maxLength={120}
                aria-invalid={!!errors.full_name}
                aria-describedby={describedBy('full_name')}
              />
              <FieldError id="full_name-error">{errors.full_name}</FieldError>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="field-phone">
                  Teléfono / WhatsApp <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="field-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Ej: 11 5555 5555"
                  value={values.phone}
                  onChange={onInput('phone')}
                  maxLength={40}
                  aria-invalid={!!errors.phone}
                  aria-describedby={describedBy('phone')}
                />
                <FieldError id="phone-error">{errors.phone}</FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="field-email">
                  Correo electrónico <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="field-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Ej: juan@correo.com"
                  value={values.email}
                  onChange={onInput('email')}
                  maxLength={120}
                  aria-invalid={!!errors.email}
                  aria-describedby={describedBy('email')}
                />
                <FieldError id="email-error">{errors.email}</FieldError>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="field-brand">
                Marca del vehículo <span className="text-destructive">*</span>
              </Label>
              <Input
                id="field-brand"
                list="brand-options"
                autoComplete="off"
                placeholder="Ej: Volkswagen o escribí la tuya"
                value={values.brand}
                onChange={onInput('brand')}
                maxLength={120}
                aria-invalid={!!errors.brand}
                aria-describedby={describedBy('brand')}
              />
              <datalist id="brand-options">
                {BRANDS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
              <FieldError id="brand-error">{errors.brand}</FieldError>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="field-model">
                  Modelo <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="field-model"
                  autoComplete="off"
                  placeholder="Ej: Gol Trend"
                  value={values.model}
                  onChange={onInput('model')}
                  maxLength={120}
                  aria-invalid={!!errors.model}
                  aria-describedby={describedBy('model')}
                />
                <FieldError id="model-error">{errors.model}</FieldError>
              </div>
              <div className="space-y-2">
                <Label htmlFor="field-year">
                  Año <span className="text-destructive">*</span>
                </Label>
                <Select value={values.year} onValueChange={set('year')}>
                  <SelectTrigger
                    id="field-year"
                    aria-invalid={!!errors.year}
                    aria-describedby={describedBy('year')}
                  >
                    <SelectValue placeholder="Seleccioná el año" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y} value={y}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError id="year-error">{errors.year}</FieldError>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <YesNo name="has_gnc" label="¿Tiene GNC?" value={values.has_gnc} onChange={set('has_gnc')} error={errors.has_gnc} />
              <YesNo name="has_vtv" label="¿Tiene VTV al día?" value={values.has_vtv} onChange={set('has_vtv')} error={errors.has_vtv} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="field-message">
                Mensaje o comentarios <span className="font-normal text-muted-foreground">(opcional)</span>
              </Label>
              <Textarea
                id="field-message"
                rows={3}
                placeholder="Contanos si buscás una cobertura en particular, uso del vehículo, etc."
                value={values.message}
                onChange={onInput('message')}
                maxLength={1000}
              />
            </div>

            {serverError && (
              <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-medium text-destructive">
                {serverError}
              </div>
            )}

            <Button type="submit" size="lg" className="h-12 w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Enviando solicitud...
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  Solicitar Cotización
                </>
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Tus datos se usan únicamente para contactarte por esta cotización.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
