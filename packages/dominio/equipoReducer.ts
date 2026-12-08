import { MAXIMO_INTEGRANTES } from "./reclutar";

// Paso 10 · Gestión de estado global. El estado son solo los IDs: los datos de cada
// héroe vienen del catálogo remoto, así no se guarda una segunda copia.
export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" }
  | { tipo: "reemplazar"; ids: number[] };

export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.includes(accion.id) || estado.length >= MAXIMO_INTEGRANTES) return estado;
      return [...estado, accion.id];
    case "retirar":
      return estado.filter((id) => id !== accion.id);
    case "vaciar":
      return [];
    case "reemplazar":
      return [...new Set(accion.ids)].slice(0, MAXIMO_INTEGRANTES);
    default:
      return estado;
  }
}
