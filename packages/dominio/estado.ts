// Paso 3 · TypeScript profundizado.
// Una unión discriminada obliga a comprobar `estado` antes de leer `datos` o `mensaje`.

export type EstadoCarga<T> =
  { estado: "cargando" } | { estado: "error"; mensaje: string } | { estado: "listo"; datos: T };

export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

// Genérico: transforma los datos de un estado listo sin perder el resto de variantes.
export function mapearEstado<T, U>(estado: EstadoCarga<T>, fn: (datos: T) => U): EstadoCarga<U> {
  return estado.estado === "listo" ? { estado: "listo", datos: fn(estado.datos) } : estado;
}

// Convierte cualquier valor lanzado en un mensaje legible sin usar `any`.
export function mensajeDe(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "string" ? error : "Error desconocido";
}
