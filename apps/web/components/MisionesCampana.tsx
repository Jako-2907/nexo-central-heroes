"use client";

import Image from "next/image";
import { useState } from "react";
import type { Mision } from "../../../packages/dominio/tipos";
import styles from "../app/page.module.css";
import BriefingMision from "./BriefingMision";

export function MisionesCampana({ misiones }: { misiones: { mision: Mision; lugar: string }[] }) {
  const [activa, setActiva] = useState<Mision | null>(null);

  return (
    <>
      <ul className={styles.misiones}>
        {misiones.map(({ mision, lugar }) => (
          <li key={mision.id} className={styles.mision}>
            <div className={styles.panoramica}>
              <Image src="/nexo/ciudad-misiones.webp" alt="" fill unoptimized />
              {mision.riesgo && <span className={styles.riesgo}>Riesgo {mision.riesgo.toLocaleLowerCase("es")}</span>}
            </div>
            <div className={styles.ficha}>
              <p className={styles.lugar}>{lugar}</p>
              <h3>{mision.nombre}</h3>
              {mision.descripcion && <p className={styles.descripcion}>{mision.descripcion}</p>}
              <dl className={styles.requisitos}>
                <div>
                  <dt>héroes</dt>
                  <dd>2–4</dd>
                </div>
                <div>
                  <dt>créditos máx.</dt>
                  <dd>{mision.presupuesto}</dd>
                </div>
                <div>
                  <dt>potencia mín.</dt>
                  <dd>{mision.objetivo}</dd>
                </div>
              </dl>
              <ul className="chips" aria-label="Roles requeridos">
                {mision.rolesRequeridos.map((rol) => (
                  <li key={rol}>{rol}</li>
                ))}
              </ul>
              <a
                href={`/formacion/${mision.id}`}
                className={styles.briefing}
                onClick={(evento) => {
                  if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
                  evento.preventDefault();
                  setActiva(mision);
                }}
                aria-label={`Ver briefing y requisitos: ${mision.nombre}`}
              >
                Ver briefing y requisitos <span aria-hidden="true">↗</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
      {activa && (
        <BriefingMision
          mision={activa}
          lugarInicial={misiones.find(({ mision }) => mision.id === activa.id)?.lugar}
          abierto
          onCerrar={() => setActiva(null)}
          hrefFormacion={`/formacion/${activa.id}`}
        />
      )}
    </>
  );
}
