import type { Equipo } from "../../../packages/dominio/tipos";

export type { Equipo };

// Paso 21 · APIs type-safe: type guard en tiempo de ejecución, sin `as` sobre datos inválidos.
const enteroPositivo = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;
const noNegativo = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    enteroPositivo(v.id) &&
    enteroPositivo(v.usuarioId) &&
    typeof v.nombre === "string" &&
    Array.isArray(v.integrantes) &&
    v.integrantes.every(enteroPositivo) &&
    noNegativo(v.coste) &&
    noNegativo(v.potencia) &&
    Array.isArray(v.roles) &&
    v.roles.every((r) => typeof r === "string")
  );
}

export type ResultadoEquipo = { ok: true; equipo: Equipo } | { ok: false; error: string };

export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  return esEquipo(valor) ? { ok: true, equipo: valor } : { ok: false, error: "Respuesta inválida" };
}
