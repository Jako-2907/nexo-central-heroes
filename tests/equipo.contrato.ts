// Paso 14 · Contrato del reducer del equipo. Recibe cualquier reducer y devuelve true
// solo si cumple todas las reglas. Sirve para distinguir una implementación correcta
// de versiones con errores (duplicados, quinto integrante, mutación, retirar o vaciar).
type Reductor = (estado: number[], accion: { tipo: string; id?: number }) => number[];

const iguales = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export function probarReducer(reducer: Reductor): boolean {
  try {
    const base = [1, 2];
    const copia = [...base];

    const anadido = reducer(base, { tipo: "añadir", id: 3 });
    if (!iguales(anadido, [1, 2, 3])) return false;
    if (!iguales(base, copia)) return false; // mutación accidental

    if (!iguales(reducer([1, 2], { tipo: "añadir", id: 2 }), [1, 2])) return false; // duplicado

    const cuatro = [1, 2, 3, 4];
    if (!iguales(reducer(cuatro, { tipo: "añadir", id: 5 }), [1, 2, 3, 4])) return false; // quinto
    if (!iguales(cuatro, [1, 2, 3, 4])) return false;

    if (!iguales(reducer([1, 2], { tipo: "retirar", id: 1 }), [2])) return false;
    if (!iguales(reducer([1, 2], { tipo: "vaciar" }), [])) return false;
    return true;
  } catch {
    return false;
  }
}
