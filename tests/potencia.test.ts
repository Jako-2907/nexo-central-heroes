import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cargarCalculadora, mediaJS, potenciaCon } from "../packages/dominio/potencia";
import { resumirEquipo } from "../packages/dominio/resumir";

afterEach(() => vi.unstubAllGlobals());

const binario = () => readFile(new URL("../labs/vite/public/potencia.wasm", import.meta.url));

async function mediaWasm() {
  const { instance } = await WebAssembly.instantiate(await binario());
  return instance.exports.media as (a: number, b: number, c: number) => number;
}

const equipo = [
  { fuerza: 45, inteligencia: 50, velocidad: 40, coste: 18, rol: "Vanguardia", id: 1, nombre: "Voltaria" },
  { fuerza: 58, inteligencia: 67, velocidad: 59, coste: 25, rol: "Control", id: 2, nombre: "Órbita" },
  { fuerza: 71, inteligencia: 84, velocidad: 78, coste: 32, rol: "Soporte", id: 3, nombre: "Cobalto" },
];

describe("paso 24 · WebAssembly", () => {
  it("media no redondea", async () => {
    const media = await mediaWasm();
    for (const [a, b, c] of [
      [60, 61, 61],
      [0, 0, 0],
      [10.5, 20.25, 30.75],
      [90, 30, 60],
    ] as const)
      expect(media(a, b, c)).toBeCloseTo((a + b + c) / 3, 12);
  });

  it("paridad WASM = JS = dominio (potencia 184)", async () => {
    const media = await mediaWasm();
    expect(potenciaCon(media, equipo)).toBe(potenciaCon(mediaJS, equipo));
    expect(potenciaCon(media, equipo)).toBe(resumirEquipo(equipo).potencia);
    expect(potenciaCon(media, equipo)).toBe(184);
  });

  it("cargarCalculadora usa WASM cuando el binario llega", async () => {
    const bytes = await binario();
    vi.stubGlobal("fetch", async () => new Response(bytes, { headers: { "Content-Type": "application/wasm" } }));
    const calc = await cargarCalculadora("/potencia.wasm");
    expect(calc.origen).toBe("wasm");
    expect(potenciaCon(calc.media, equipo)).toBe(184);
  });

  it("fallback a JS si la carga falla (404 o red)", async () => {
    vi.stubGlobal("fetch", async () => new Response("no", { status: 404 }));
    const a = await cargarCalculadora("/no-existe.wasm");
    expect(a.origen).toBe("js");
    vi.stubGlobal("fetch", async () => {
      throw new Error("red");
    });
    const b = await cargarCalculadora("/potencia.wasm");
    expect(b.origen).toBe("js");
    expect(potenciaCon(b.media, equipo)).toBe(184);
  });
});
