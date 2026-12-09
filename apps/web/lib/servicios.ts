import { solicitar } from "./http";
import type { EntradaEquipo } from "../../../packages/dominio/tipos";

export type { EntradaEquipo };

// Paso 17 · Servicios web. Devuelven el JSON recibido; la validación de forma la hace
// el cliente tipado (clienteNexo.ts) antes de que la interfaz use los datos.

// GET /heroes?pagina={pagina} → Pagina<Heroe> con count, next, previous y results.
export async function obtenerHeroes(pagina: number, signal?: AbortSignal): Promise<unknown> {
  return solicitar(`/heroes?pagina=${encodeURIComponent(pagina)}`, { signal });
}

// GET /heroes/{id} → Heroe.
export async function obtenerHeroe(id: number): Promise<unknown> {
  return solicitar(`/heroes/${encodeURIComponent(id)}`);
}

// POST /equipos con Bearer token → 201 con el equipo creado (id, coste y potencia del servidor).
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<unknown> {
  return solicitar("/equipos", { metodo: "POST", token, cuerpo: datos });
}
