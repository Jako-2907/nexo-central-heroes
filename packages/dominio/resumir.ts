import type { Heroe, Mision } from "./tipos";

// Paso 5 · Recorrer arrays y objetos.
export type Resumen = { coste: number; potencia: number; roles: string[] };

// Media de las tres estadísticas de un héroe, sin redondear.
export const mediaHeroe = (h: Pick<Heroe, "fuerza" | "inteligencia" | "velocidad">): number =>
  (h.fuerza + h.inteligencia + h.velocidad) / 3;

export function resumirEquipo(equipo: Heroe[]): Resumen {
  const coste = equipo.reduce((total, heroe) => total + heroe.coste, 0);
  // Se redondea una sola vez, al final, para no acumular errores de redondeo.
  const potencia = Math.round(equipo.reduce((total, heroe) => total + mediaHeroe(heroe), 0));
  const roles = [...new Set(equipo.map((heroe) => heroe.rol))];
  return { coste, potencia, roles };
}

// Estadísticas de una ficha como pares [etiqueta, valor] para recorrerlas con un solo map.
export const ESTADISTICAS = ["fuerza", "inteligencia", "velocidad"] as const;
export type Estadistica = (typeof ESTADISTICAS)[number];

export function estadisticasDe(heroe: Heroe): Array<[Estadistica, number]> {
  return Object.entries(heroe).filter((par): par is [Estadistica, number] =>
    (ESTADISTICAS as readonly string[]).includes(par[0]),
  );
}

// Requisitos de una misión: some/every/find sobre el resumen del equipo.
export type Requisitos = {
  dentroDePresupuesto: boolean;
  alcanzaObjetivo: boolean;
  cubreRoles: boolean;
  rolesFaltantes: string[];
  tamanoValido: boolean;
  cumple: boolean;
};

export function comprobarRequisitos(equipo: Heroe[], mision: Mision, potencia?: number): Requisitos {
  const resumen = resumirEquipo(equipo);
  const potenciaFinal = potencia ?? resumen.potencia;
  const rolesFaltantes = mision.rolesRequeridos.filter((rol) => !equipo.some((h) => h.rol === rol));
  const tamanoValido = equipo.length >= 2 && equipo.length <= 4;
  const dentroDePresupuesto = resumen.coste <= mision.presupuesto;
  const alcanzaObjetivo = potenciaFinal >= mision.objetivo;
  const cubreRoles = mision.rolesRequeridos.every((rol) => resumen.roles.includes(rol));
  return {
    dentroDePresupuesto,
    alcanzaObjetivo,
    cubreRoles,
    rolesFaltantes,
    tamanoValido,
    cumple: tamanoValido && dentroDePresupuesto && alcanzaObjetivo && cubreRoles,
  };
}

export const buscarHeroe = (heroes: Heroe[], id: number): Heroe | undefined => heroes.find((heroe) => heroe.id === id);
