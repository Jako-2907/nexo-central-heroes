import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

// Valores de packages/estilos/primitivos.css
const p = {
  tinta900: "#0c181a",
  pino800: "#142426",
  pino500: "#304243",
  salvia400: "#6d897a",
  niebla300: "#a4b5b3",
  niebla200: "#c0d0c6",
  niebla50: "#eef1e8",
  lima300: "#c9ee85",
  musgo950: "#142320",
  oro300: "#dfc48a",
};

describe("contraste WCAG", () => {
  it("negro sobre blanco da 21 en cualquier orden", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });
  it("luminancia entre 0 y 1", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBeCloseTo(1, 9);
  });
  it("#777777 sobre blanco: falla AA normal y pasa texto grande", () => {
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });
  it("rechaza hexadecimales inválidos", () => {
    for (const malo of ["c9ee85", "#c9ee8", "#ggeeff", "#fff"]) expect(() => contraste(malo, "#000000")).toThrow();
  });
});

describe("la paleta NEXO cumple AA", () => {
  it.each([
    ["texto sobre superficie", p.niebla50, p.pino800],
    ["texto suave sobre superficie", p.niebla200, p.pino800],
    ["texto tenue sobre superficie", p.niebla300, p.pino800],
    ["acento lima sobre fondo", p.lima300, p.tinta900],
    ["acento oro sobre fondo", p.oro300, p.tinta900],
    ["texto sobre acento lima", p.musgo950, p.lima300],
    ["texto sobre acento oro", p.musgo950, p.oro300],
  ])("%s", (_n, texto, fondo) => expect(cumpleAA(texto, fondo)).toBe(true));

  it("el borde normal no basta para delimitar campos (1.71); el borde fuerte sí (≥ 3)", () => {
    expect(contraste(p.pino500, p.tinta900)).toBe(1.71);
    expect(contraste(p.salvia400, p.tinta900)).toBeGreaterThanOrEqual(3);
  });
});
