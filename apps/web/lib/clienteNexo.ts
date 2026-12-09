import { z } from "zod";
import { solicitar } from "./http";
import { obtenerHeroe, obtenerHeroes } from "./servicios";
import * as op from "./operaciones";
import { interpretarEquipo } from "./respuestaEquipo";
import { crearCacheCatalogo } from "./cacheCatalogo";
import { recorrerPaginas } from "../../../packages/dominio/cargar";
import {
  asignacionSchema,
  heroeSchema,
  lugarSchema,
  misionSchema,
  paginaSchema,
  validar,
} from "../../../packages/dominio/esquemas";
import type {
  Asignacion,
  EntradaAsignacion,
  EntradaEquipo,
  EntradaMision,
  Equipo,
  Heroe,
  Lugar,
  Mision,
  Pagina,
} from "../../../packages/dominio/tipos";

// Paso 21 · Cliente HTTP tipado. Envuelve los métodos de servicios.ts y operaciones.ts
// y valida cada respuesta contra el contrato antes de entregarla a la interfaz.
// Una forma inesperada rechaza con Error("Respuesta inválida"), distinto de HTTP o red.

const equipoValido = (valor: unknown): Equipo => {
  const r = interpretarEquipo(valor);
  if (!r.ok) throw new Error(r.error);
  return r.equipo;
};

const paginaHeroes = paginaSchema(heroeSchema);
const paginaMisiones = paginaSchema(misionSchema);
const paginaLugares = paginaSchema(lugarSchema);

export const heroes = {
  pagina: async (n: number, signal?: AbortSignal): Promise<Pagina<Heroe>> =>
    validar(paginaHeroes, await obtenerHeroes(n, signal)),
  obtener: async (id: number): Promise<Heroe> => validar(heroeSchema, await obtenerHeroe(id)),
  // Recorre todas las páginas siguiendo `next` hasta null.
  todos: (): Promise<Heroe[]> => {
    const signal = AbortSignal.timeout(12_000);
    return recorrerPaginas((n) => heroes.pagina(n, signal));
  },
};

// Caché compartida del catálogo público (deduplica peticiones entre componentes).
export const cacheHeroes = crearCacheCatalogo(() => heroes.todos());

export const misiones = {
  todas: (): Promise<Mision[]> =>
    recorrerPaginas(async (n) => validar(paginaMisiones, await solicitar(`/misiones?pagina=${n}`))),
  obtener: async (id: number): Promise<Mision> => validar(misionSchema, await solicitar(`/misiones/${id}`)),
  publicar: async (token: string, datos: EntradaMision): Promise<Mision> =>
    validar(misionSchema, await solicitar("/misiones", { metodo: "POST", token, cuerpo: datos })),
};

export const cacheMisiones = crearCacheCatalogo(() => misiones.todas());

export const lugares = {
  todos: (): Promise<Lugar[]> =>
    recorrerPaginas(async (n) => validar(paginaLugares, await solicitar(`/lugares?pagina=${n}`))),
};

export const equipos = {
  listar: async (token: string): Promise<Equipo[]> => {
    const lista = await op.listarEquipos(token);
    if (!Array.isArray(lista)) throw new Error("Respuesta inválida");
    return lista.map(equipoValido);
  },
  obtener: async (token: string, id: number) => equipoValido(await op.obtenerEquipo(token, id)),
  crear: async (token: string, datos: EntradaEquipo) => equipoValido(await op.crearEquipo(token, datos)),
  reemplazar: async (token: string, id: number, datos: EntradaEquipo) =>
    equipoValido(await op.reemplazarEquipo(token, id, datos)),
  actualizar: async (token: string, id: number, cambios: Partial<EntradaEquipo>) =>
    equipoValido(await op.actualizarEquipo(token, id, cambios)),
  eliminar: (token: string, id: number) => op.eliminarEquipo(token, id),
};

const listaAsignaciones = z.array(asignacionSchema);

export const asignaciones = {
  listar: async (token: string): Promise<Asignacion[]> =>
    validar(listaAsignaciones, await op.listarAsignaciones(token)),
  obtener: async (token: string, id: number): Promise<Asignacion> =>
    validar(asignacionSchema, await op.obtenerAsignacion(token, id)),
  crear: async (token: string, datos: EntradaAsignacion): Promise<Asignacion> =>
    validar(asignacionSchema, await op.crearAsignacion(token, datos)),
  reemplazar: async (token: string, id: number, datos: EntradaAsignacion): Promise<Asignacion> =>
    validar(asignacionSchema, await op.reemplazarAsignacion(token, id, datos)),
  actualizar: async (token: string, id: number, cambios: Partial<EntradaAsignacion>): Promise<Asignacion> =>
    validar(asignacionSchema, await op.actualizarAsignacion(token, id, cambios)),
  eliminar: (token: string, id: number) => op.eliminarAsignacion(token, id),
};
