/** Llama a una función serverless de /api y devuelve su JSON ({ ok, ... }). */
export async function invokeFunction(name, payload = {}) {
  const res = await fetch(`/api/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Respuesta inesperada del servidor.');
  }
  return data;
}
