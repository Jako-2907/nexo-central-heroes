"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { consultarMision, type MisionGraphql } from "../lib/consultas";
import { mensajeDeError } from "../lib/errores";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import type { Mision } from "../../../packages/dominio/tipos";
import { Dialogo } from "./Dialogo";
import styles from "./BriefingMision.module.css";

type Props = { mision: Mision; abierto: boolean; onCerrar: () => void; hrefFormacion?: string; lugarInicial?: string };

// Briefing de la misión. El lugar y los héroes sugeridos llegan por GraphQL (consulta con variables).
// Este componente se carga con next/dynamic solo cuando se abre: no pesa en la carga inicial.
export default function BriefingMision({ mision, abierto, onCerrar, hrefFormacion, lugarInicial }: Props) {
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
    <Dialogo abierto={abierto} titulo={mision.nombre} onCerrar={onCerrar} amplio>
      <p className="kicker">
        {[
          mision.riesgo && `Riesgo ${mision.riesgo.toLocaleLowerCase("es")}`,
          estado.estado === "listo" ? estado.datos.lugar.nombre : lugarInicial,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {mision.descripcion && (
        <section className={styles.objetivo}>
          <h3>Tu objetivo</h3>
          <p>{mision.descripcion}</p>
        </section>
      )}
      <h3>Condiciones para completar la misión</h3>
      <dl className={styles.condiciones}>
        <div>
          <dt>Integrantes</dt>
          <dd>
            2–4 <small>héroes distintos</small>
          </dd>
        </div>
        <div>
          <dt>Presupuesto máximo</dt>
          <dd>
            {mision.presupuesto} <small>créditos</small>
          </dd>
        </div>
        <div>
          <dt>Potencia mínima</dt>
          <dd>
            {mision.objetivo} <small>puntos</small>
          </dd>
        </div>
      </dl>
      <div className={styles.roles}>
        <strong>Roles obligatorios</strong>
        <ul className="chips" aria-label="Roles obligatorios">
          {mision.rolesRequeridos.map((rol) => (
            <li key={rol}>{rol}</li>
          ))}
        </ul>
      </div>
      <details className={styles.formula}>
        <summary>¿Cómo se calcula la potencia?</summary>
        <p>
          Cada héroe aporta el promedio de su fuerza, inteligencia y velocidad. Se suman los promedios de todo el equipo
          y se redondea el total al final.
        </p>
      </details>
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
        <footer className={styles.pie}>
          <Link href={hrefFormacion} className="boton-primario">
            Formar equipo para esta misión <span aria-hidden="true">↗</span>
          </Link>
        </footer>
      )}
    </Dialogo>
  );
}
