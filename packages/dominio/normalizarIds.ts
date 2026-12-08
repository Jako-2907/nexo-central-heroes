// Paso 26 · Desarrollo asistido por IA.
// Propuesta de IA rechazada: valor.map(Number).filter(Boolean)
//  - convierte "2" y true en números (2 y 1): acepta tipos que el contrato no admite;
//  - deja pasar negativos y decimales (-3, 1.5 son truthy);
//  - conserva duplicados; y lanza si `valor` no es un array.
// Corrección: comprobar el tipo real de cada elemento, sin convertir.
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<number>();
  for (const elemento of valor) {
    if (typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0) vistos.add(elemento);
  }
  return [...vistos];
}
