import { describe, expect, it } from "vitest";
import { crearPresupuesto } from "./presupuesto";

describe("crearPresupuesto", () => {
  it("deriva el saldo al añadir y retirar", () => {
    const p = crearPresupuesto(100);
    expect(p.disponible.value).toBe(100);
    p.añadir(25);
    p.añadir(30);
    expect(p.disponible.value).toBe(45);
    p.retirar(0);
    expect(p.costes.value).toEqual([30]);
    expect(p.disponible.value).toBe(70);
  });

  it("notifica cambios y no muta el array anterior", () => {
    const p = crearPresupuesto(100);
    const original = p.costes.value;
    let ultimo: number | undefined;
    const parar = p.disponible.subscribe((v) => (ultimo = v));
    p.añadir(25);
    expect(ultimo).toBe(75);
    expect(original).toEqual([]);
    parar();
  });

  it("crea presupuestos independientes", () => {
    const a = crearPresupuesto(100);
    const b = crearPresupuesto(80);
    a.añadir(50);
    expect(b.disponible.value).toBe(80);
  });

  it("calcula potencia derivada redondeando al final", () => {
    const p = crearPresupuesto(100);
    p.añadir(18, 45);
    p.añadir(25, 184 / 3);
    expect(p.potencia.value).toBe(106);
  });
});
