// Acceso a Supabase a través de funciones RPC protegidas por una clave secreta del servidor.
// Las tablas viven en un esquema privado que la API pública no expone.

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta configurar la variable de entorno ${name}.`);
  return value;
}

export async function rpc(fn, args = {}) {
  const url = `${env('SUPABASE_URL').replace(/\/$/, '')}/rest/v1/rpc/${fn}`;
  const key = env('SUPABASE_ANON_KEY');
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_secret: env('SERVER_RPC_SECRET'), ...args }),
  });
  const text = await res.text();
  if (!res.ok) {
    let detail = text;
    try {
      detail = JSON.parse(text).message || text;
    } catch {
      /* respuesta no JSON */
    }
    throw new Error(`Error de base de datos (${fn}): ${detail}`);
  }
  return text ? JSON.parse(text) : null;
}
