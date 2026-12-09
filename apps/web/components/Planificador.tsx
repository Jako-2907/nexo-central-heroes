"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useEquipo } from "../context/equipo";
import { cacheHeroes } from "../lib/clienteNexo";
import { mensajeDeError } from "../lib/errores";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { filtrarPorNombreYRol } from "../../../packages/dominio/filtrar";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { FiltrosCatalogo, useFiltrosUrl } from "./FiltrosCatalogo";
import { PanelEquipo } from "./PanelEquipo";
import { TarjetaHeroe } from "./TarjetaHeroe";

// El diálogo del briefing (y su consulta GraphQL) se descarga solo al abrirlo.
const BriefingMision = dynamic(() => import("./BriefingMision"), { ssr: false });

// Planificador CSR: el catálogo se carga en el navegador desde la caché compartida
// (dos componentes que lo pidan a la vez hacen una sola petición por página).
export function Planificador({ mision }: { mision: Mision }) {
  const [estado, setEstado] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [briefing, setBriefing] = useState(false);
  const [seleccionImportada, setSeleccionImportada] = useState("");
  const [errorImportacion, setErrorImportacion] = useState("");
  const { ids, despachar } = useEquipo();
  const { nombre, rol, cambiar } = useFiltrosUrl();

  const [intento, setIntento] = useState(0);

  // Suscripción a la caché: el estado solo cambia cuando llega la respuesta.
  useEffect(() => {
    let vigente = true;
    cacheHeroes
      .obtener()
      .then((datos) => vigente && setEstado({ estado: "listo", datos }))
      .catch((e: unknown) => vigente && setEstado({ estado: "error", mensaje: mensajeDeError(e) }));
    return () => {
      vigente = false;
    };
  }, [intento]);

  // Botón Actualizar: invalida la caché y vuelve a pedir el catálogo.
  const actualizar = () => {
    cacheHeroes.invalidar();
    setEstado({ estado: "cargando" });
    setIntento((n) => n + 1);
  };

  const heroes = estado.estado === "listo" ? estado.datos : [];
  const visibles = filtrarPorNombreYRol(heroes, nombre, rol);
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
    setSeleccionImportada("");
    setErrorImportacion("");
  }

  return (
    <>
      <div className="acciones">
        <button type="button" className="boton-primario" onClick={() => setBriefing(true)}>
          Ver briefing
        </button>
        <button type="button" className="boton-secundario" onClick={actualizar}>
          Actualizar catálogo
        </button>
      </div>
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
      {briefing && <BriefingMision mision={mision} abierto={briefing} onCerrar={() => setBriefing(false)} />}

      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <FiltrosCatalogo nombre={nombre} rol={rol} onCambiar={cambiar} total={visibles.length} />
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
          <ul className="rejilla">
            {visibles.map((heroe) => (
              <li key={heroe.id}>
                <TarjetaHeroe
                  heroe={heroe}
                  seleccionada={ids.includes(heroe.id)}
                  deshabilitada={lleno}
                  onReclutar={(h) => despachar({ tipo: "añadir", id: h.id })}
                />
              </li>
            ))}
          </ul>
        </section>
        <PanelEquipo mision={mision} heroes={heroes} />
      </div>
    </>
  );
}
