"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useEquipo } from "../context/equipo";
import { cacheHeroes } from "../lib/clienteNexo";
import { mensajeDeError } from "../lib/errores";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import { mediaHeroe } from "../../../packages/dominio/resumir";
import { ROLES } from "../../../packages/dominio/tipos";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { rutaHeroe } from "./EnlaceHeroe";
import { useFiltrosUrl } from "./FiltrosCatalogo";
import { PanelEquipo } from "./PanelEquipo";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./Planificador.module.css";
import { TarjetaHeroe } from "./TarjetaHeroe";

// El diálogo del briefing (y su consulta GraphQL) se descarga solo al abrirlo.
const BriefingMision = dynamic(() => import("./BriefingMision"), { ssr: false });

export function Planificador({ mision, heroesIniciales }: { mision: Mision; heroesIniciales?: Heroe[] }) {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>(() =>
    heroesIniciales ? { estado: "listo", datos: heroesIniciales } : { estado: "cargando" },
  );
  const [briefing, setBriefing] = useState(false);
  const [seleccionImportada, setSeleccionImportada] = useState("");
  const [errorImportacion, setErrorImportacion] = useState("");
  const [avisoEquipo, setAvisoEquipo] = useState("");
  const [orden, setOrden] = useState("nombre");
  const [soloAsequibles, setSoloAsequibles] = useState(false);
  const { ids, despachar } = useEquipo();
  const { nombre, rol, cambiar } = useFiltrosUrl();

  const [intento, setIntento] = useState(0);

  // Suscripción a la caché: el estado solo cambia cuando llega la respuesta.
  useEffect(() => {
    if (intento === 0 && heroesIniciales) return;
    let vigente = true;
    cacheHeroes
      .obtener()
      .then((datos) => vigente && setEstado({ estado: "listo", datos }))
      .catch((e: unknown) => {
        if (!vigente) return;
        const mensaje =
          e instanceof Error && e.name === "TimeoutError" ? "La API tardó demasiado en responder." : mensajeDeError(e);
        setEstado({ estado: "error", mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [heroesIniciales, intento]);

  // Botón Actualizar: invalida la caché y vuelve a pedir el catálogo.
  const actualizar = () => {
    cacheHeroes.invalidar();
    setEstado({ estado: "cargando" });
    setIntento((n) => n + 1);
  };

  const heroes = estado.estado === "listo" ? estado.datos : [];
  const coste = heroes.reduce((suma, heroe) => (ids.includes(heroe.id) ? suma + heroe.coste : suma), 0);
  const consulta = nombre.trim().toLocaleLowerCase("es");
  const visibles = heroes
    .filter(
      (h) =>
        (!rol || h.rol === rol) &&
        [h.nombre, h.poder].some((texto) => texto?.toLocaleLowerCase("es").includes(consulta)) &&
        (!soloAsequibles || coste + (ids.includes(h.id) ? 0 : h.coste) <= mision.presupuesto),
    )
    .sort((a, b) => {
      if (orden === "potencia") return mediaHeroe(b) - mediaHeroe(a);
      if (orden === "coste") return a.coste - b.coste;
      return a.nombre.localeCompare(b.nombre, "es");
    });
  const lleno = ids.length >= MAXIMO_INTEGRANTES;

  function importarSeleccion() {
    let valor: unknown;
    try {
      valor = JSON.parse(seleccionImportada);
    } catch {
      setErrorImportacion("Escribe un array JSON, por ejemplo [1, 2].");
      return;
    }

    const nuevos = normalizarIds(valor);
    if (
      !Array.isArray(valor) ||
      nuevos.length !== valor.length ||
      nuevos.length < 1 ||
      nuevos.length > MAXIMO_INTEGRANTES ||
      nuevos.some((id) => !heroes.some((heroe) => heroe.id === id))
    ) {
      setErrorImportacion("Incluye entre uno y cuatro IDs distintos de héroes del catálogo.");
      return;
    }

    despachar({ tipo: "reemplazar", ids: nuevos });
    setAvisoEquipo(`Selección importada: ${nuevos.length} héroes.`);
    setSeleccionImportada("");
    setErrorImportacion("");
  }

  return (
    <>
      <header className={styles.mision}>
        <Link href="/">← Volver a la campaña</Link>
        <p className="kicker">Preparación del escuadrón</p>
        <div className={styles.cabeceraArsenal}>
          <h1>{mision.nombre}</h1>
          <button type="button" className={styles.enlace} onClick={() => setBriefing(true)}>
            Objetivo y condiciones ↗
          </button>
        </div>
        <p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
      </header>
      {briefing && <BriefingMision mision={mision} abierto={briefing} onCerrar={() => setBriefing(false)} />}

      <section className={styles.escenario} aria-labelledby="cuartel">
        <header className={styles.cabecera}>
          <h2 id="cuartel">Cuartel de operaciones</h2>
          <p>
            {ids.length}/{MAXIMO_INTEGRANTES} unidades{mision.riesgo && ` · ${mision.riesgo}`}
          </p>
        </header>
        <ol className={styles.puestos} aria-label="Puestos del escuadrón">
          {Array.from({ length: MAXIMO_INTEGRANTES }, (_, indice) => {
            const id = ids[indice];
            const heroe = heroes.find((h) => h.id === id);
            return (
              <li key={indice} className={styles.puesto}>
                {heroe ? (
                  <Link
                    className={styles.unidad}
                    href={rutaHeroe(heroe.id)}
                    aria-label={`Ver expediente de ${heroe.nombre} desde el cuartel`}
                  >
                    <div className={styles.figura}>
                      <RetratoHeroe nombre={heroe.nombre} arte={heroe.arte} tipo="cuerpo" />
                    </div>
                    <strong>{heroe.nombre}</strong>
                    <small>{heroe.rol}</small>
                  </Link>
                ) : id === undefined ? (
                  <a href="#arsenal" aria-label={`Reclutar unidad para la plaza ${indice + 1}`}>
                    <span aria-hidden="true">+</span> Reclutar unidad
                  </a>
                ) : (
                  <span>Unidad seleccionada</span>
                )}
                {!heroe && <small>Plaza {indice + 1}</small>}
              </li>
            );
          })}
        </ol>
        <p className={styles.ayuda}>
          {ids.length === 0
            ? "Recluta héroes en el arsenal para formar tu escuadrón."
            : "Selecciona un héroe para consultar su expediente."}
        </p>
      </section>

      <div className={`dos-columnas ${styles.arsenal}`}>
        <section id="arsenal" aria-labelledby="titulo-arsenal" tabIndex={-1}>
          <p className="kicker">El escuadrón</p>
          <div className={styles.cabeceraArsenal}>
            <h2 id="titulo-arsenal">Arsenal de héroes</h2>
            {estado.estado === "listo" && (
              <p aria-live="polite">
                {visibles.length} / {heroes.length} agentes
              </p>
            )}
          </div>
          <div className={styles.resumenEquipo}>
            <span role="status" aria-live="polite">
              {avisoEquipo && `${avisoEquipo} `}
              {ids.length} de {MAXIMO_INTEGRANTES} plazas ocupadas.
            </span>
            <a href="#cuartel">Ver escuadrón</a>
          </div>
          <button type="button" className={styles.enlace} onClick={actualizar}>
            Actualizar catálogo
          </button>
          {estado.estado === "listo" && (
            <details>
              <summary>Importar selección de héroes</summary>
              <form
                className="campo"
                onSubmit={(evento) => {
                  evento.preventDefault();
                  importarSeleccion();
                }}
              >
                <label htmlFor="seleccion-importada">IDs de héroes en JSON</label>
                <input
                  id="seleccion-importada"
                  placeholder="[1, 2]"
                  value={seleccionImportada}
                  onChange={(evento) => setSeleccionImportada(evento.target.value)}
                  aria-invalid={Boolean(errorImportacion)}
                  aria-describedby={errorImportacion ? "error-seleccion-importada" : undefined}
                />
                {errorImportacion && (
                  <p id="error-seleccion-importada" role="alert">
                    {errorImportacion}
                  </p>
                )}
                <button type="submit" className="boton-secundario">
                  Importar selección
                </button>
              </form>
            </details>
          )}
          {estado.estado === "listo" && (
            <div className={styles.filtros} role="search" aria-label="Filtrar agentes">
              <label className="campo">
                Buscar agente
                <input
                  type="search"
                  aria-label="Buscar por nombre o poder"
                  placeholder="Buscar por nombre o poder…"
                  value={nombre}
                  onChange={(e) => cambiar(e.target.value, rol)}
                />
              </label>
              <label className="campo">
                Ordenar por
                <select value={orden} onChange={(e) => setOrden(e.target.value)}>
                  <option value="nombre">Nombre A–Z</option>
                  <option value="potencia">Mayor potencia</option>
                  <option value="coste">Menor coste</option>
                </select>
              </label>
              <div className={styles.roles} role="group" aria-label="Filtrar por rol">
                {["", ...ROLES].map((opcion) => (
                  <button
                    key={opcion}
                    type="button"
                    className="boton-secundario"
                    aria-pressed={rol === opcion}
                    onClick={() => cambiar(nombre, opcion)}
                  >
                    {opcion || "Todos"}
                  </button>
                ))}
              </div>
              <label className={styles.presupuesto}>
                <input type="checkbox" checked={soloAsequibles} onChange={(e) => setSoloAsequibles(e.target.checked)} />{" "}
                Dentro del presupuesto
              </label>
            </div>
          )}
          {estado.estado === "cargando" && (
            <p role="status" className="esqueleto">
              Cargando héroes…
            </p>
          )}
          {estado.estado === "error" && (
            <div role="alert">
              <p>Conexión interrumpida: {estado.mensaje}</p>
              <button type="button" className="boton-primario" onClick={actualizar}>
                Reintentar
              </button>
            </div>
          )}
          {estado.estado === "listo" && visibles.length === 0 && (
            <p className="vacio">Sin héroes que coincidan con los filtros.</p>
          )}
          <ul className={`rejilla ${styles.agentes}`}>
            {visibles.map((heroe) => (
              <li key={heroe.id}>
                <TarjetaHeroe
                  heroe={heroe}
                  seleccionada={ids.includes(heroe.id)}
                  deshabilitada={lleno}
                  onCambiarSeleccion={(h) => {
                    const retirar = ids.includes(h.id);
                    despachar({ tipo: retirar ? "retirar" : "añadir", id: h.id });
                    setAvisoEquipo(`${h.nombre} ${retirar ? "salió del" : "se unió al"} escuadrón.`);
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
        <PanelEquipo
          mision={mision}
          heroes={heroes}
          onBriefing={() => setBriefing(true)}
          onVaciar={() => {
            despachar({ tipo: "vaciar" });
            setAvisoEquipo("Escuadrón vacío.");
          }}
        />
      </div>
    </>
  );
}
