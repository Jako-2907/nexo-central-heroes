"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { nombreDeLugar } from "../../../packages/dominio/etiqueta";
import type { Lugar, Mision } from "../../../packages/dominio/tipos";
import { useSesion } from "../context/sesion";
import { interpretarPublicaciones, leerPublicaciones, suscribirPublicaciones } from "../lib/misionesPublicadas";
import styles from "../app/page.module.css";
import BriefingMision from "./BriefingMision";

export function MisionesCampana({
  misiones,
  lugares,
}: {
  misiones: { mision: Mision; lugar: string }[];
  lugares: Lugar[];
}) {
  const [activa, setActiva] = useState<Mision | null>(null);
  const { sesion, restaurando } = useSesion();
  const recientes = useSyncExternalStore(
    suscribirPublicaciones,
    () => (sesion && !restaurando ? leerPublicaciones(sesion.usuario.id) : "[]"),
    () => "[]",
  );
  const publicadas = new Set(misiones.map(({ mision }) => mision.id));
  const pendientes = interpretarPublicaciones(recientes)
    .filter(({ id }) => !publicadas.has(id))
    .map((mision) => ({ mision, lugar: nombreDeLugar(lugares, mision.lugarId) }));

  useEffect(() => {
    const destino = window.location.hash.slice(1);
    if (destino.startsWith("mision-")) document.getElementById(destino)?.scrollIntoView();
  }, [recientes]);

  if (!misiones.length && !pendientes.length) return <p>No hay misiones disponibles.</p>;

  return (
    <>
      <ul className={styles.misiones}>
        {[...pendientes, ...misiones].map(({ mision, lugar }) => (
          <li key={mision.id} id={`mision-${mision.id}`} className={styles.mision}>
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
              {publicadas.has(mision.id) ? (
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
              ) : (
                <p>Pendiente de aparecer en el catálogo público.</p>
              )}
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
