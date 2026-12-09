"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSesion } from "../../context/sesion";
import { asignaciones, cacheHeroes, cacheMisiones, equipos } from "../../lib/clienteNexo";
import { mensajeDeError } from "../../lib/errores";
import type { EstadoCarga } from "../../../../packages/dominio/estado";
import type { Asignacion, Equipo, Heroe, Mision } from "../../../../packages/dominio/tipos";
import { Dialogo } from "../../components/Dialogo";
import { EditorEquipo } from "./EditorEquipo";
import { ListaAsignaciones } from "./ListaAsignaciones";
import styles from "./equipos.module.css";

type Datos = { equipos: Equipo[]; asignaciones: Asignacion[]; heroes: Heroe[]; misiones: Mision[] };
type Aviso = { tipo: "ok" | "error"; texto: string } | null;

async function cargarDatos(token: string): Promise<Datos> {
  const [lista, asig, heroes, misiones] = await Promise.all([
    equipos.listar(token),
    asignaciones.listar(token),
    cacheHeroes.obtener(),
    cacheMisiones.obtener(),
  ]);
  return { equipos: lista, asignaciones: asig, heroes, misiones };
}

export function GestionEquipos() {
  const { sesion, restaurando, revisarError } = useSesion();
  const [estado, setEstado] = useState<EstadoCarga<Datos>>({ estado: "cargando" });
  const [editando, setEditando] = useState<number | null>(null);
  const [porEliminar, setPorEliminar] = useState<Equipo | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [consultaId, setConsultaId] = useState("");
  const [consulta, setConsulta] = useState<string>("");

  const token = sesion?.token;

  // Siempre se vuelve a consultar la API: es la fuente de verdad (coste, potencia y roles los calcula el servidor).
  const aplicar = useCallback(
    (p: Promise<Datos>) =>
      p
        .then((datos) => setEstado({ estado: "listo", datos }))
        .catch((e: unknown) => {
          revisarError(e);
          setEstado({ estado: "error", mensaje: mensajeDeError(e) });
        }),
    [revisarError],
  );

  const recargar = useCallback(async () => {
    if (token) await aplicar(cargarDatos(token));
  }, [token, aplicar]);

  useEffect(() => {
    if (token) void aplicar(cargarDatos(token));
  }, [token, aplicar]);

  if (restaurando) return <p role="status">Comprobando la sesión…</p>;
  if (!sesion || !token)
    return (
      <p>
        Necesitas una sesión para ver tus equipos. <Link href="/ingresar?volver=/equipos">Ingresa aquí</Link>.
      </p>
    );

  const confirmarEliminar = async () => {
    if (!porEliminar) return;
    const equipo = porEliminar;
    setPorEliminar(null);
    try {
      await equipos.eliminar(token, equipo.id);
      setAviso({ tipo: "ok", texto: `Equipo «${equipo.nombre}» eliminado.` });
      await recargar();
    } catch (e) {
      revisarError(e);
      setAviso({ tipo: "error", texto: mensajeDeError(e, "eliminar-equipo") });
    }
  };

  const consultarPorId = async () => {
    const id = Number(consultaId);
    if (!Number.isInteger(id) || id <= 0) {
      setConsulta("Escribe un ID entero positivo.");
      return;
    }
    try {
      const e = await equipos.obtener(token, id);
      setConsulta(`Equipo ${e.id}: ${e.nombre} · coste ${e.coste} · potencia ${e.potencia}`);
    } catch (error) {
      revisarError(error);
      setConsulta(mensajeDeError(error));
    }
  };

  if (estado.estado === "cargando") return <p role="status">Consultando tus equipos en la API…</p>;
  if (estado.estado === "error")
    return (
      <div role="alert">
        <p>{estado.mensaje}</p>
        <button type="button" className="boton-primario" onClick={() => void recargar()}>
          Reintentar
        </button>
      </div>
    );

  const { datos } = estado;
  const [primeraMision] = datos.misiones;
  const nombreHeroe = (id: number) => datos.heroes.find((h) => h.id === id)?.nombre ?? `Héroe ${id}`;

  return (
    <>
      {aviso && (
        <p role={aviso.tipo === "ok" ? "status" : "alert"} className={styles.aviso}>
          {aviso.texto}
        </p>
      )}

      <section aria-labelledby="titulo-lista">
        <h2 id="titulo-lista">Equipos ({datos.equipos.length})</h2>
        {datos.equipos.length === 0 ? (
          <p className="vacio">
            Aún no tienes equipos.{" "}
            {primeraMision && (
              <>
                <Link href={`/formacion/${primeraMision.id}`}>Forma uno en la primera misión</Link>.
              </>
            )}
          </p>
        ) : (
          <ul className={styles.lista}>
            {datos.equipos.map((equipo) => (
              <li key={equipo.id} className="superficie">
                {editando === equipo.id ? (
                  <EditorEquipo
                    equipo={equipo}
                    heroes={datos.heroes}
                    token={token}
                    onCancelar={() => setEditando(null)}
                    onGuardado={async (texto) => {
                      setEditando(null);
                      setAviso({ tipo: "ok", texto });
                      await recargar();
                    }}
                    onError={revisarError}
                  />
                ) : (
                  <>
                    <h3>{equipo.nombre}</h3>
                    <p className={styles.meta}>
                      ID {equipo.id} · coste {equipo.coste} · potencia {equipo.potencia} · {equipo.roles.join(", ")}
                    </p>
                    <p>{equipo.integrantes.map(nombreHeroe).join(" · ")}</p>
                    <div className="acciones">
                      <button type="button" className="boton-secundario" onClick={() => setEditando(equipo.id)}>
                        Editar
                      </button>
                      <button type="button" className="boton-secundario" onClick={() => setPorEliminar(equipo)}>
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <ListaAsignaciones
        token={token}
        equipos={datos.equipos}
        misiones={datos.misiones}
        asignaciones={datos.asignaciones}
        onCambio={async (texto, tipo) => {
          setAviso({ tipo, texto });
          await recargar();
        }}
        onError={revisarError}
      />

      <section aria-labelledby="titulo-consulta" className={styles.consulta}>
        <h2 id="titulo-consulta">Consultar un equipo por ID</h2>
        <p>Solo puedes leer tus propios equipos: un ID de otra cuenta responde «No encontrado».</p>
        <div className="acciones">
          <label htmlFor="consulta-id">ID de equipo</label>
          <input
            id="consulta-id"
            inputMode="numeric"
            value={consultaId}
            onChange={(e) => setConsultaId(e.target.value)}
          />
          <button type="button" className="boton-secundario" onClick={() => void consultarPorId()}>
            Consultar
          </button>
        </div>
        {consulta && <p role="status">{consulta}</p>}
      </section>

      <Dialogo abierto={porEliminar !== null} titulo="¿Eliminar este equipo?" onCerrar={() => setPorEliminar(null)}>
        <p>Se eliminará «{porEliminar?.nombre}» de la API. Si tiene asignaciones, primero debes quitarlas.</p>
        <div className="acciones">
          <button type="button" className="boton-primario" onClick={() => void confirmarEliminar()}>
            Sí, eliminar
          </button>
        </div>
      </Dialogo>
    </>
  );
}
