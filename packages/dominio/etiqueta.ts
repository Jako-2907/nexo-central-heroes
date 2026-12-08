// Paso 7 · JavaScript moderno: destructuring, valores por defecto, ?? y ?.
// `??` solo sustituye null/undefined: un presupuesto 0 o un nombre "" se conservan.
export function etiquetaMision(mision?: { nombre?: string | null; presupuesto?: number | null }) {
  const { nombre, presupuesto } = mision ?? {};
  return { nombre: nombre ?? "Sin misión", presupuesto: presupuesto ?? 100 };
}

export function nombreDeLugar(
  lugares: ReadonlyArray<{ id: number; nombre: string }> | undefined,
  lugarId: number | undefined,
): string {
  return lugares?.find((l) => l.id === lugarId)?.nombre ?? "Lugar desconocido";
}
