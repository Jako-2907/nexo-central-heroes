import { useEffect, useRef, useState } from "react";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";
import "./App.css";

// Datos de ejemplo tomados del catálogo real (coste y media de cada héroe).
const HEROES = [
  { nombre: "Voltaria", coste: 18, media: 45 },
  { nombre: "Órbita", coste: 25, media: 184 / 3 },
  { nombre: "Cobalto", coste: 32, media: 233 / 3 },
  { nombre: "Bruma", coste: 39, media: 232 / 3 },
];
const LIMITE = 100;

const presupuesto = crearPresupuesto(LIMITE);

// Contador de renders: cada render dispara el efecto, que suma y escribe en el DOM
// (sin leer refs durante el render ni provocar renders extra).
function useRenders(etiqueta: string) {
  const n = useRef(0);
  const nodo = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    n.current++;
    if (nodo.current) nodo.current.textContent = `${etiqueta}: ${n.current}`;
  });
  return nodo;
}

// Versión con signals: solo este componente lee las señales.
function PanelSignals() {
  useSignals();
  const renders = useRenders("Renders de este panel");
  return (
    <section className="panel" aria-label="Con signals">
      <h2>Con signals</h2>
      <p>
        Disponible: <strong>{presupuesto.disponible.value}</strong> · Potencia:{" "}
        <strong>{presupuesto.potencia.value}</strong>
      </p>
      <ul>
        {presupuesto.costes.value.map((c, i) => (
          <li key={i}>
            {c} créditos{" "}
            <button type="button" onClick={() => presupuesto.retirar(i)}>
              Retirar
            </button>
          </li>
        ))}
      </ul>
      <p className="renders" ref={renders} />
    </section>
  );
}

// Versión con estado de React: el padre guarda el array y lo pasa por props.
function PanelReact({ costes, onRetirar }: { costes: number[]; onRetirar: (i: number) => void }) {
  const renders = useRenders("Renders de este panel");
  const disponible = LIMITE - costes.reduce((t, c) => t + c, 0);
  return (
    <section className="panel" aria-label="Con useState">
      <h2>Con useState</h2>
      <p>
        Disponible: <strong>{disponible}</strong>
      </p>
      <ul>
        {costes.map((c, i) => (
          <li key={i}>
            {c} créditos{" "}
            <button type="button" onClick={() => onRetirar(i)}>
              Retirar
            </button>
          </li>
        ))}
      </ul>
      <p className="renders" ref={renders} />
    </section>
  );
}

export default function App() {
  const [costes, setCostes] = useState<number[]>([]);
  const rendersApp = useRenders("Renders del componente App");
  return (
    <main>
      <p className="kicker">Laboratorio · Reactividad y signals</p>
      <h1>Presupuesto y potencia derivados</h1>
      <p ref={rendersApp} />
      <div className="controles">
        {HEROES.map((h) => (
          <div key={h.nombre}>
            <button type="button" onClick={() => presupuesto.añadir(h.coste, h.media)}>
              Reclutar {h.nombre} (signals)
            </button>
            <button type="button" onClick={() => setCostes((c) => [...c, h.coste])}>
              Reclutar {h.nombre} (useState)
            </button>
          </div>
        ))}
      </div>
      <div className="paneles">
        <PanelSignals />
        <PanelReact costes={costes} onRetirar={(i) => setCostes((c) => c.filter((_, j) => j !== i))} />
      </div>
    </main>
  );
}
