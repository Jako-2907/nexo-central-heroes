import { solicitar } from "./http";
import { crearEquipo } from "./servicios";
import type { EntradaAsignacion, EntradaEquipo } from "../../../packages/dominio/tipos";

// Paso 18 · REST API: los doce métodos de equipos y asignaciones.
// Listas → array; lectura/escritura → recurso; DELETE → undefined (204 sin leer JSON).
// Todos envían Authorization: Bearer <token>; POST, PUT y PATCH envían JSON.

export async function listarEquipos(token: string): Promise<unknown> {
  return solicitar("/equipos", { token });
}

export async function obtenerEquipo(token: string, id: number): Promise<unknown> {
  return solicitar(`/equipos/${id}`, { token });
}

export { crearEquipo };

export async function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<unknown> {
  return solicitar(`/equipos/${id}`, { metodo: "PUT", token, cuerpo: datos });
}

export async function actualizarEquipo(token: string, id: number, cambios: Partial<EntradaEquipo>): Promise<unknown> {
  return solicitar(`/equipos/${id}`, { metodo: "PATCH", token, cuerpo: cambios });
}

export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await solicitar(`/equipos/${id}`, { metodo: "DELETE", token });
}

export async function listarAsignaciones(token: string): Promise<unknown> {
  return solicitar("/asignaciones", { token });
}

export async function obtenerAsignacion(token: string, id: number): Promise<unknown> {
  return solicitar(`/asignaciones/${id}`, { token });
}

export async function crearAsignacion(token: string, datos: EntradaAsignacion): Promise<unknown> {
  return solicitar("/asignaciones", { metodo: "POST", token, cuerpo: datos });
}

export async function reemplazarAsignacion(token: string, id: number, datos: EntradaAsignacion): Promise<unknown> {
  return solicitar(`/asignaciones/${id}`, { metodo: "PUT", token, cuerpo: datos });
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>,
): Promise<unknown> {
  return solicitar(`/asignaciones/${id}`, { metodo: "PATCH", token, cuerpo: cambios });
}

export async function eliminarAsignacion(token: string, id: number): Promise<void> {
  await solicitar(`/asignaciones/${id}`, { metodo: "DELETE", token });
}
