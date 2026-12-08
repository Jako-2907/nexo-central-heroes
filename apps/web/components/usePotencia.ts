"use client";

import { useEffect, useState } from "react";
import { cargarCalculadora, mediaJS, type Calculadora } from "../../../packages/dominio/potencia";

// Carga el módulo WASM una sola vez por pestaña. Mientras carga, o si falla,
// la potencia se calcula con la implementación JS (misma fórmula).
let compartida: Promise<Calculadora> | null = null;

export function usePotencia(): Calculadora {
  const [calc, setCalc] = useState<Calculadora>({ origen: "js", media: mediaJS, motivo: "cargando WASM" });
  useEffect(() => {
    let vigente = true;
    compartida ??= cargarCalculadora("/potencia.wasm");
    void compartida.then((c) => {
      if (vigente) setCalc(c);
    });
    return () => {
      vigente = false;
    };
  }, []);
  return calc;
}
