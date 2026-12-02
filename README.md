# Organización Alzamendi · Asesores en Seguros

Cotizador público de seguros de auto + panel interno protegido por PIN.

- **Frontend:** React 18 + Vite, Tailwind CSS (tokens en `src/index.css`), componentes estilo shadcn/ui, lucide-react, framer-motion, react-router-dom, moment.
- **Backend:** funciones serverless de Vercel en `api/` (`submitQuote`, `adminApi`).
- **Base de datos:** Supabase (Postgres). Las tablas viven en el esquema `private`, que la API pública no expone; solo se accede mediante funciones `srv_*` protegidas por `SERVER_RPC_SECRET`.
- **Emails:** [Resend](https://resend.com).
- **Hosting:** Vercel (cada push a la rama conectada se publica solo).

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Sitio público con el formulario de cotización |
| `/admin` | Panel del productor (PIN por defecto: `1234`; cambialo desde el panel) |
| `*` | Página 404 |

## Variables de entorno (Vercel)

| Variable | Uso |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto Supabase |
| `SUPABASE_ANON_KEY` | Clave publicable de Supabase |
| `SERVER_RPC_SECRET` | Clave que habilita las funciones `srv_*` de la base |
| `RESEND_API_KEY` | Clave de Resend para enviar los avisos por email |
| `EMAIL_FROM_ADDRESS` | Remitente verificado en Resend (por defecto `onboarding@resend.dev`) |

Sin `RESEND_API_KEY` las solicitudes se guardan igual y el motivo del fallo de envío queda visible en el panel.
Con el remitente de prueba `onboarding@resend.dev`, Resend solo entrega a la casilla dueña de la cuenta; para enviar a cualquier casilla hay que verificar un dominio propio en Resend.

## Desarrollo local

```bash
npm install
npm run dev
```

`npm run dev` levanta solo el frontend; para probar también `api/` usá `vercel dev`.

## Logo

El logo está en `public/logo.svg` (y `public/favicon.svg`). Para usar el logo definitivo reemplazá ese archivo o cambiá `BRAND_LOGO_URL` en `src/components/BrandLogo.jsx`.
