// Paso 16 · Arquitecturas de rendering. Se ejecuta en componentes de servidor:
// cache "no-store" fuerza render dinámico (SSR) para ver misiones recién publicadas.
export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const base = api.replace(/\/+$/, "");
  const respuesta = await fetch(`${base}/catalogo`, { cache: "no-store" });
  if (!respuesta.ok) {
    const error = new Error(`No se pudo cargar el catálogo (HTTP ${respuesta.status})`) as Error & { status: number };
    error.status = respuesta.status;
    throw error;
  }
  return respuesta.json();
}
