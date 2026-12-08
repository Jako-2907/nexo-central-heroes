// Paso 28 · Prueba de humo de la publicación. Se ejecuta con Node (no depende del CORS del navegador).
async function status(url: string): Promise<number | null> {
  try {
    return (await fetch(url)).status;
  } catch {
    return null; // fallo de red: no hubo status HTTP
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const sinBarra = (u: string) => u.replace(/\/+$/, "");
  // Ambas se comprueban siempre, en paralelo: un fallo no impide conocer la otra.
  const [f, a] = await Promise.all([status(`${sinBarra(frontend)}/catalogo`), status(`${sinBarra(api)}/salud`)]);
  return { lista: f === 200 && a === 200, frontend: f, api: a };
}
