// Paso 29 · Profesionalización: comprueba la estructura del índice de evidencias.
export type Evidencia = { paso: number; ruta: string; simbolo: string; prueba: string };

export function revisarEntrega(evidencias: Evidencia[]): { lista: boolean; faltantes: number[] } {
  const porPaso = new Map<number, Evidencia[]>();
  for (const e of evidencias) {
    if (!Number.isInteger(e.paso) || e.paso < 1 || e.paso > 29) continue;
    porPaso.set(e.paso, [...(porPaso.get(e.paso) ?? []), e]);
  }
  const completo = (lista: Evidencia[] | undefined) =>
    lista?.length === 1 && [lista[0]!.ruta, lista[0]!.simbolo, lista[0]!.prueba].every((c) => c.trim() !== "");
  const faltantes = Array.from({ length: 29 }, (_, i) => i + 1).filter((paso) => !completo(porPaso.get(paso)));
  return { lista: faltantes.length === 0, faltantes };
}
