import type { Heroe } from "./tipos";

export const MAXIMO_INTEGRANTES = 4;

// Paso 6 · Spread y rest. Nunca muta `equipo`: devuelve un array nuevo o el mismo si no cambia.
export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  if (equipo.some((h) => h.id === heroe.id) || equipo.length >= MAXIMO_INTEGRANTES) return equipo;
  return [...equipo, heroe];
}

export function retirar(equipo: Heroe[], id: number): Heroe[] {
  return equipo.filter((h) => h.id !== id);
}

// Rest: recoge cualquier cantidad de costes en un array.
export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
