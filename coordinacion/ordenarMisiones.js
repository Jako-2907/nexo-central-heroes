/**
 * @template {{ id: number, presupuesto: number }} Mision
 * @param {readonly Mision[]} misiones
 */
export function ordenarMisiones(misiones) {
  return [...misiones].sort((a, b) => a.presupuesto - b.presupuesto || a.id - b.id);
}
