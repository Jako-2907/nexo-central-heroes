import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

type Reductor = Parameters<typeof probarReducer>[0];
const correcto: Reductor = (e, a) => equipoReducer(e, a as Parameters<typeof equipoReducer>[1]);

describe("equipoReducer", () => {
  it("cumple el contrato completo", () => {
    expect(probarReducer(correcto)).toBe(true);
  });

  it("añade y retira sin mutar", () => {
    const e = Object.freeze([1, 2]) as number[];
    expect(equipoReducer(e, { tipo: "añadir", id: 3 })).toEqual([1, 2, 3]);
    expect(equipoReducer(e, { tipo: "retirar", id: 1 })).toEqual([2]);
    expect(e).toEqual([1, 2]);
  });

  it("rechaza duplicados y un quinto integrante", () => {
    expect(equipoReducer([1, 2], { tipo: "añadir", id: 2 })).toEqual([1, 2]);
    expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([1, 2, 3, 4]);
  });

  it("vacía el equipo", () => {
    expect(equipoReducer([1, 2], { tipo: "vaciar" })).toEqual([]);
  });
});

describe("probarReducer distingue reducers defectuosos", () => {
  const malos: Record<string, Reductor> = {
    "admite duplicados": (e, a) => (a.tipo === "añadir" ? [...e, a.id!] : correcto(e, a)),
    "admite un quinto": (e, a) => (a.tipo === "añadir" && !e.includes(a.id!) ? [...e, a.id!] : correcto(e, a)),
    "muta el estado": (e, a) => {
      if (a.tipo === "añadir" && !e.includes(a.id!) && e.length < 4) {
        e.push(a.id!);
        return e;
      }
      return correcto(e, a);
    },
    "no retira": (e, a) => (a.tipo === "retirar" ? e : correcto(e, a)),
    "no vacía": (e, a) => (a.tipo === "vaciar" ? e : correcto(e, a)),
    lanza: () => {
      throw new Error("roto");
    },
  };
  for (const [nombre, reducer] of Object.entries(malos)) {
    it(`detecta: ${nombre}`, () => expect(probarReducer(reducer)).toBe(false));
  }
});
