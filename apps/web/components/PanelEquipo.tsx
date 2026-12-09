"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { equipos } from "../lib/clienteNexo";
import { asignarEquipo } from "../lib/consultas";
import { mensajeDeError } from "../lib/errores";
import { equipoSchema, type DatosEquipo } from "../lib/formulario";
import { potenciaCon } from "../../../packages/dominio/potencia";
import { comprobarRequisitos, resumirEquipo } from "../../../packages/dominio/resumir";
import { sumarCreditos, MAXIMO_INTEGRANTES } from "../../../packages/dominio/reclutar";
import type { Equipo, Heroe, Mision } from "../../../packages/dominio/tipos";
import { usePotencia } from "./usePotencia";
import styles from "./PanelEquipo.module.css";

type Props = { mision: Mision; heroes: Heroe[]; onBriefing: () => void; onVaciar: () => void };

// Panel de la formación: puestos del escuadrón, cifras, requisitos, guardar y asignar.
export function PanelEquipo({ mision, heroes, onBriefing, onVaciar }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, revisarError } = useSesion();
  const calc = usePotencia();
  const [guardadoCon, setGuardadoCon] = useState<{ equipo: Equipo; ids: number[] } | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [asignando, setAsignando] = useState(false);

  // Derivados: integrantes desde el catálogo, sin duplicar datos en el estado.
  const integrantes = ids.map((id) => heroes.find((h) => h.id === id)).filter((h): h is Heroe => Boolean(h));
  const { roles } = resumirEquipo(integrantes);
  const coste = sumarCreditos(...integrantes.map((h) => h.coste));
  const potencia = potenciaCon(calc.media, integrantes);
  const requisitos = comprobarRequisitos(integrantes, mision, potencia);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: { nombre: "", integrantes: [] },
  });

  // El equipo guardado solo vale mientras los integrantes no cambien.
  const guardado =
    guardadoCon && guardadoCon.ids.length === ids.length && guardadoCon.ids.every((id, i) => id === ids[i])
      ? guardadoCon.equipo
      : null;

  // Los integrantes del formulario son los IDs del Context (React Hook Form, no estado de React).
  useEffect(() => {
    setValue("integrantes", ids, { shouldValidate: false });
  }, [ids, setValue]);

  const guardar = handleSubmit(async (datos) => {
    if (!sesion) return;
    setAviso(null);
    try {
      const equipo = await equipos.crear(sesion.token, datos);
      setGuardadoCon({ equipo, ids: [...ids] });
      setAviso({
        tipo: "ok",
        texto: `Equipo guardado: «${equipo.nombre}» (coste ${equipo.coste}, potencia ${equipo.potencia} según la API).`,
      });
    } catch (e) {
      revisarError(e);
      setAviso({ tipo: "error", texto: mensajeDeError(e) });
    }
  });

  const asignar = async () => {
    if (!sesion || !guardado) return;
    setAsignando(true);
    setAviso(null);
    try {
      const asignacion = await asignarEquipo(sesion.token, { equipoId: guardado.id, misionId: mision.id });
      setAviso({ tipo: "ok", texto: `Equipo asignado a la misión (asignación ${asignacion.id}).` });
    } catch (e) {
      revisarError(e);
      setAviso({ tipo: "error", texto: mensajeDeError(e) });
    } finally {
      setAsignando(false);
    }
  };

  return (
    <aside className={styles.panel} aria-label="Tu equipo">
      <p className="kicker">Planificador de misión</p>
      <h2 className={styles.titulo}>{mision.nombre}</h2>
      {mision.descripcion && <p>{mision.descripcion}</p>}
      <button type="button" className={styles.enlace} onClick={onBriefing}>
        Ver requisitos de esta misión ↗
      </button>
      <div className={styles.condiciones}>
        <p>
          2–{MAXIMO_INTEGRANTES} héroes · Máx. {mision.presupuesto} cr. · Mín. {mision.objetivo} pts
        </p>
        <p>
          Roles: <strong>{mision.rolesRequeridos.join(" + ")}</strong>
        </p>
      </div>
      <div className={styles.cabeceraEquipo}>
        <h3>
          Tu formación{" "}
          <span>
            {ids.length}/{MAXIMO_INTEGRANTES}
          </span>
        </h3>
        <button type="button" className={styles.enlace} onClick={onVaciar} disabled={!ids.length}>
          Vaciar
        </button>
      </div>
      <ol className={styles.formacion}>
        {Array.from({ length: MAXIMO_INTEGRANTES }, (_, indice) => {
          const id = ids[indice];
          const heroe = heroes.find((h) => h.id === id);
          return (
            <li key={indice}>
              {heroe ? (
                <>
                  <span>
                    {heroe.nombre} · {heroe.rol}
                  </span>
                  <button
                    type="button"
                    className={styles.enlace}
                    onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                    aria-label={`Quitar a ${heroe.nombre}`}
                  >
                    Quitar
                  </button>
                </>
              ) : id !== undefined ? (
                <span>Unidad seleccionada</span>
              ) : (
                <a href="#arsenal">＋ Recluta un agente</a>
              )}
            </li>
          );
        })}
      </ol>

      <dl className={styles.cifras}>
        <div className={coste > mision.presupuesto ? styles.excedido : undefined}>
          <dt>Coste</dt>
          <dd>
            {coste} / {mision.presupuesto}
          </dd>
        </div>
        <div>
          <dt>Potencia</dt>
          <dd>
            {potencia} / {mision.objetivo}
          </dd>
        </div>
        <div>
          <dt>Roles</dt>
          <dd>{roles.join(", ") || "—"}</dd>
        </div>
      </dl>
      <p className={styles.motor}>
        Cálculo: {calc.origen === "wasm" ? "WebAssembly" : `JavaScript (${calc.motivo ?? "fallback"})`}
      </p>

      <ul className={styles.requisitos} aria-label="Requisitos de la misión">
        <li data-ok={requisitos.tamanoValido}>{requisitos.tamanoValido ? "✓" : "✗"} Entre 2 y 4 héroes</li>
        <li data-ok={requisitos.dentroDePresupuesto}>
          {requisitos.dentroDePresupuesto ? "✓" : "✗"} Dentro del presupuesto
        </li>
        <li data-ok={requisitos.alcanzaObjetivo}>{requisitos.alcanzaObjetivo ? "✓" : "✗"} Alcanza el objetivo</li>
        <li data-ok={requisitos.cubreRoles}>
          {requisitos.cubreRoles ? "✓" : "✗"} Roles cubiertos
          {requisitos.rolesFaltantes.length > 0 && ` (faltan: ${requisitos.rolesFaltantes.join(", ")})`}
        </li>
      </ul>

      {sesion ? (
        <form onSubmit={(e) => void guardar(e)} noValidate className={styles.formulario}>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            {...register("nombre")}
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
          />
          {errors.nombre && (
            <p id="error-nombre-equipo" className={styles.error}>
              {errors.nombre.message}
            </p>
          )}
          {errors.integrantes && <p className={styles.error}>{errors.integrantes.message}</p>}
          <button type="submit" className="boton-primario" disabled={isSubmitting}>
            {isSubmitting ? "Guardando…" : "Guardar equipo"}
          </button>
          <button
            type="button"
            className="boton-secundario"
            onClick={() => void asignar()}
            disabled={!guardado || !requisitos.cumple || asignando}
          >
            {asignando ? "Asignando…" : "Asignar a la misión"}
          </button>
          {guardado && !requisitos.cumple && (
            <p className={styles.nota}>Para asignar, el equipo debe cumplir todos los requisitos.</p>
          )}
        </form>
      ) : (
        <p>
          <Link href={`/ingresar?volver=${encodeURIComponent(`/formacion/${mision.id}`)}`}>Ingresa</Link> para guardar
          el equipo y asignarlo.
        </p>
      )}

      {aviso && (
        <p role={aviso.tipo === "ok" ? "status" : "alert"} className={aviso.tipo === "ok" ? styles.ok : styles.error}>
          {aviso.texto}
        </p>
      )}
    </aside>
  );
}
