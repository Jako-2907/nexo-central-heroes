import { misionSchema } from "../../../packages/dominio/esquemas";
import type { Mision } from "../../../packages/dominio/tipos";

const CAMBIO = "nexo:misiones-publicadas";
const clave = (usuarioId: number) => `nexo.misiones-publicadas.${usuarioId}`;

export function leerPublicaciones(usuarioId: number): string {
  try {
    return sessionStorage.getItem(clave(usuarioId)) ?? "[]";
  } catch {
    return "[]";
  }
}

export function interpretarPublicaciones(datos: string): Mision[] {
  try {
    const resultado = misionSchema.array().safeParse(JSON.parse(datos));
    return resultado.success ? resultado.data : [];
  } catch {
    return [];
  }
}

export function guardarPublicacion(usuarioId: number, mision: Mision) {
  const anteriores = interpretarPublicaciones(leerPublicaciones(usuarioId));
  sessionStorage.setItem(
    clave(usuarioId),
    JSON.stringify([mision, ...anteriores.filter(({ id }) => id !== mision.id)]),
  );
  window.dispatchEvent(new Event(CAMBIO));
}

export function suscribirPublicaciones(notificar: () => void) {
  window.addEventListener(CAMBIO, notificar);
  return () => window.removeEventListener(CAMBIO, notificar);
}
