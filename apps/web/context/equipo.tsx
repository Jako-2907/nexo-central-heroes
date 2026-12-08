"use client";

import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { equipoReducer, type Accion } from "../../../packages/dominio/equipoReducer";

export type AccionEquipo = Accion;

type ValorEquipo = {
  ids: number[];
  despachar: (accion: AccionEquipo) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado LOCAL del equipo en formación (Context + reducer). Separación de estados:
//  - remoto: catálogo y equipos guardados, siempre desde la API;
//  - local: los IDs elegidos aquí, antes de guardar;
//  - URL: filtros de búsqueda (nombre y rol) en la query string.
// El Context guarda solo IDs; los datos de cada héroe vienen del catálogo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  const valor = useMemo(() => ({ ids, despachar }), [ids]);
  return <EquipoContext.Provider value={valor}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
