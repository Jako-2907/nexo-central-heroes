"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { consultarMision, type MisionGraphql } from "../lib/consultas";
import { mensajeDeError } from "../lib/errores";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import type { Mision } from "../../../packages/dominio/tipos";
import { Dialogo } from "./Dialogo";

type Props = { mision: Mision; abierto: boolean; onCerrar: () => void; hrefFormacion?: string };

// Briefing de la misión. El lugar y los héroes sugeridos llegan por GraphQL (consulta con variables).
// Este componente se carga con next/dynamic solo cuando se abre: no pesa en la carga inicial.
export default function BriefingMision({ mision, abierto, onCerrar, hrefFormacion }: Props) {
  const [estado, setEstado] = useState<EstadoCarga<MisionGraphql>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!abierto) return;
    let vigente = true;
    consultarMision(mision.id)
      .then((datos) => vigente && setEstado({ estado: "listo", datos }))
      .catch((e: unknown) => vigente && setEstado({ estado: "error", mensaje: mensajeDeError(e) }));
    return () => {
      vigente = false;
    };
  }, [abierto, mision.id, intento]);

  return (
    <Dialogo abierto={abierto} titulo={`Briefing · ${mision.nombre}`} onCerrar={onCerrar}>
      <dl className="lista-datos">
        <div>
          <dt>Objetivo de potencia</dt>
          <dd>{mision.objetivo}</dd>
        </div>
        <div>
          <dt>Presupuesto</dt>
          <dd>{mision.presupuesto} créditos</dd>
        </div>
        <div>
          <dt>Roles requeridos</dt>
          <dd>{mision.rolesRequeridos.join(", ")}</dd>
        </div>
        {mision.riesgo && (
          <div>
            <dt>Riesgo</dt>
            <dd>{mision.riesgo}</dd>
          </div>
        )}
      </dl>
      <p>
        Condiciones: de 2 a 4 héroes distintos, coste total dentro del presupuesto, todos los roles requeridos cubiertos
        y potencia = redondear(Σ (fuerza + inteligencia + velocidad) / 3) igual o mayor al objetivo.
      </p>
      {estado.estado === "cargando" && <p role="status">Consultando la misión por GraphQL…</p>}
      {estado.estado === "error" && (
        <div role="alert">
          <p>{estado.mensaje}</p>
          <button
            type="button"
            className="boton-primario"
            onClick={() => {
              setEstado({ estado: "cargando" });
              setIntento((n) => n + 1);
            }}
          >
            Reintentar
          </button>
        </div>
      )}
      {estado.estado === "listo" && (
        <>
          <p>
            Lugar: <strong>{estado.datos.lugar.nombre}</strong>
          </p>
          <h3>Héroes con los roles requeridos</h3>
          <ul className="chips">
            {estado.datos.heroes.map((h) => (
              <li key={h.id}>
                {h.nombre} <small>{h.rol}</small>
              </li>
            ))}
          </ul>
        </>
      )}
      {hrefFormacion && (
        <Link href={hrefFormacion} className="boton-primario" onClick={onCerrar}>
          Preparar equipo
        </Link>
      )}
    </Dialogo>
  );
}
