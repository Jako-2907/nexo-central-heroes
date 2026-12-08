// Paso 25 · Performance: caché en memoria del catálogo público.
// - Deduplica: dos llamadas simultáneas comparten la misma promesa.
// - Un fallo no se guarda: la siguiente llamada reintenta.
// - invalidar() descarta la caché; una carga vieja que termine después no la pisa.
// No se usa para datos privados de una sesión.
export function crearCacheCatalogo<T>(cargar: () => Promise<T>): { obtener: () => Promise<T>; invalidar: () => void } {
  let promesa: Promise<T> | null = null;
  let generacion = 0;

  function obtener(): Promise<T> {
    if (promesa) return promesa;
    const mia = ++generacion;
    const actual = cargar().catch((error: unknown) => {
      if (mia === generacion) promesa = null;
      throw error;
    });
    promesa = actual;
    return actual;
  }

  function invalidar() {
    generacion++;
    promesa = null;
  }

  return { obtener, invalidar };
}
