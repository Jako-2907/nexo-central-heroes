import { mediaHeroe } from "./resumir";
import type { Heroe } from "./tipos";

// Paso 24 · WebAssembly. Misma fórmula en JS y en WASM:
// potencia = redondear(suma de medias), redondeando solo después de sumar.

type Stats = Pick<Heroe, "fuerza" | "inteligencia" | "velocidad">;
export type FuncionMedia = (fuerza: number, inteligencia: number, velocidad: number) => number;

export const mediaJS: FuncionMedia = (f, i, v) => mediaHeroe({ fuerza: f, inteligencia: i, velocidad: v });

export function potenciaCon(media: FuncionMedia, equipo: Stats[]): number {
  return Math.round(equipo.reduce((total, h) => total + media(h.fuerza, h.inteligencia, h.velocidad), 0));
}

export type Calculadora = { origen: "wasm" | "js"; media: FuncionMedia; motivo?: string };

function esMedia(valor: unknown): valor is FuncionMedia {
  return typeof valor === "function";
}

// Carga el binario; si el navegador no soporta WASM, la red falla o el módulo no exporta
// `media`, devuelve la implementación JS con el motivo del fallback.
export async function cargarCalculadora(url: string): Promise<Calculadora> {
  try {
    if (typeof WebAssembly === "undefined") throw new Error("WebAssembly no disponible");
    const respuesta = fetch(url);
    const { instance } =
      typeof WebAssembly.instantiateStreaming === "function"
        ? await WebAssembly.instantiateStreaming(
            respuesta.then((r) => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r;
            }),
          )
        : await WebAssembly.instantiate(await (await respuesta).arrayBuffer());
    const media = instance.exports.media;
    if (!esMedia(media)) throw new Error("El módulo no exporta media");
    return { origen: "wasm", media };
  } catch (error) {
    return { origen: "js", media: mediaJS, motivo: error instanceof Error ? error.message : String(error) };
  }
}

// Medición reproducible: incluye la carga del binario (transferencia + compilación)
// y luego N cálculos con cada implementación.
export async function medirPotencia(url: string, equipo: Stats[], repeticiones = 10000) {
  const t0 = performance.now();
  const calc = await cargarCalculadora(url);
  const carga = performance.now() - t0;
  const t1 = performance.now();
  let r1 = 0;
  for (let i = 0; i < repeticiones; i++) r1 = potenciaCon(calc.media, equipo);
  const tWasm = performance.now() - t1;
  const t2 = performance.now();
  let r2 = 0;
  for (let i = 0; i < repeticiones; i++) r2 = potenciaCon(mediaJS, equipo);
  const tJs = performance.now() - t2;
  return { origen: calc.origen, cargaMs: carga, calculoMs: tWasm, jsMs: tJs, iguales: r1 === r2, potencia: r1 };
}
