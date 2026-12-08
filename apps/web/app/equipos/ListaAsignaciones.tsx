"use client";

import { useState } from "react";
import { asignaciones as api } from "../../lib/clienteNexo";
import { mensajeDeError } from "../../lib/errores";
import type { Asignacion, Equipo, Mision } from "../../../../packages/dominio/tipos";
import styles from "./equipos.module.css";

type Props = {
  token: string;
  equipos: Equipo[];
  misiones: Mision[];
  asignaciones: Asignacion[];
  onCambio: (texto: string, tipo: "ok" | "error") => Promise<void>;
  onError: (error: unknown) => void;
};

// Las opciones muestran nombre + ID: así el texto exacto del nombre solo aparece en la tarjeta del equipo.
const etiquetaEquipo = (e: Equipo) => `${e.nombre} (ID ${e.id})`;

export function ListaAsignaciones({ token, equipos, misiones, asignaciones, onCambio, onError }: Props) {
  const [nueva, setNueva] = useState({ equipoId: "", misionId: "" });
  const [edicion, setEdicion] = useState<{ id: number; equipoId: string; misionId: string } | null>(null);
  const [detalle, setDetalle] = useState("");

  const nombreEquipo = (id: number) => equipos.find((e) => e.id === id)?.nombre ?? `Equipo ${id}`;
  const nombreMision = (id: number) => misiones.find((m) => m.id === id)?.nombre ?? `Misión ${id}`;

  const ejecutar = async (accion: () => Promise<string>) => {
    try {
      await onCambio(await accion(), "ok");
    } catch (e) {
      onError(e);
      await onCambio(mensajeDeError(e), "error");
    }
  };

  // POST /asignaciones: la API comprueba propiedad, presupuesto, potencia y roles (400 si no cumple, 409 si se repite).
  const crear = () =>
    ejecutar(async () => {
      const a = await api.crear(token, { equipoId: Number(nueva.equipoId), misionId: Number(nueva.misionId) });
      setNueva({ equipoId: "", misionId: "" });
      return `Asignación ${a.id} creada: ${nombreEquipo(a.equipoId)} → ${nombreMision(a.misionId)}.`;
    });

  // Solo cambió la misión → PATCH; cambiaron ambos campos → PUT.
  const guardarEdicion = (original: Asignacion) =>
    ejecutar(async () => {
      if (!edicion) return "Sin cambios.";
      const equipoId = Number(edicion.equipoId);
      const misionId = Number(edicion.misionId);
      const a =
        equipoId === original.equipoId
          ? await api.actualizar(token, original.id, { misionId })
          : await api.reemplazar(token, original.id, { equipoId, misionId });
      setEdicion(null);
      return `Asignación ${a.id} actualizada.`;
    });

  const eliminar = (a: Asignacion) =>
    ejecutar(async () => {
      await api.eliminar(token, a.id);
      return `Asignación ${a.id} eliminada.`;
    });

  const verDetalle = async (id: number) => {
    try {
      const a = await api.obtener(token, id);
      setDetalle(`Asignación ${a.id}: equipo ${a.equipoId} en misión ${a.misionId} (usuario ${a.usuarioId}).`);
    } catch (e) {
      onError(e);
      setDetalle(mensajeDeError(e));
    }
  };

  return (
    <section aria-labelledby="titulo-asignaciones" className={styles.asignaciones}>
      <h2 id="titulo-asignaciones">Asignaciones ({asignaciones.length})</h2>

      <form
        className="acciones"
        onSubmit={(e) => {
          e.preventDefault();
          void crear();
        }}
      >
        <label htmlFor="nueva-equipo">Equipo a asignar</label>
        <select
          id="nueva-equipo"
          required
          value={nueva.equipoId}
          onChange={(e) => setNueva({ ...nueva, equipoId: e.target.value })}
        >
          <option value="">Elige un equipo</option>
          {equipos.map((e) => (
            <option key={e.id} value={e.id}>
              {etiquetaEquipo(e)}
            </option>
          ))}
        </select>
        <label htmlFor="nueva-mision">Misión destino</label>
        <select
          id="nueva-mision"
          required
          value={nueva.misionId}
          onChange={(e) => setNueva({ ...nueva, misionId: e.target.value })}
        >
          <option value="">Elige una misión</option>
          {misiones.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>
        <button type="submit" className="boton-primario">
          Crear asignación
        </button>
      </form>

      {asignaciones.length === 0 ? (
        <p className="vacio">Sin asignaciones.</p>
      ) : (
        <ul className={styles.lista}>
          {asignaciones.map((a) => (
            <li key={a.id} className="superficie">
              <p>{`#${a.id} · ${nombreEquipo(a.equipoId)} → ${nombreMision(a.misionId)}`}</p>
              {edicion?.id === a.id ? (
                <div className="acciones">
                  <label htmlFor={`asig-${a.id}-equipo`}>Equipo</label>
                  <select
                    id={`asig-${a.id}-equipo`}
                    value={edicion.equipoId}
                    onChange={(e) => setEdicion({ ...edicion, equipoId: e.target.value })}
                  >
                    {equipos.map((e) => (
                      <option key={e.id} value={e.id}>
                        {etiquetaEquipo(e)}
                      </option>
                    ))}
                  </select>
                  <label htmlFor={`asig-${a.id}-mision`}>Misión</label>
                  <select
                    id={`asig-${a.id}-mision`}
                    value={edicion.misionId}
                    onChange={(e) => setEdicion({ ...edicion, misionId: e.target.value })}
                  >
                    {misiones.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nombre}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="boton-primario" onClick={() => void guardarEdicion(a)}>
                    Guardar asignación
                  </button>
                  <button type="button" className="boton-secundario" onClick={() => setEdicion(null)}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="acciones">
                  <button type="button" className="boton-secundario" onClick={() => void verDetalle(a.id)}>
                    Ver detalle
                  </button>
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => setEdicion({ id: a.id, equipoId: String(a.equipoId), misionId: String(a.misionId) })}
                  >
                    Cambiar asignación
                  </button>
                  <button type="button" className="boton-secundario" onClick={() => void eliminar(a)}>
                    Quitar asignación
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {detalle && <p role="status">{detalle}</p>}
    </section>
  );
}
