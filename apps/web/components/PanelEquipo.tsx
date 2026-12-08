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
import { RetratoHeroe } from "./RetratoHeroe";
import { usePotencia } from "./usePotencia";
import styles from "./PanelEquipo.module.css";

type Props = { mision: Mision; heroes: Heroe[] };

// Panel de la formación: puestos del escuadrón, cifras, requisitos, guardar y asignar.
export function PanelEquipo({ mision, heroes }: Props) {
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
      <p className="kicker">
        Misión {mision.id} · {ids.length} de {MAXIMO_INTEGRANTES} héroes
      </p>

      <ol className={styles.puestos} aria-label="Puestos del escuadrón">
        {Array.from({ length: MAXIMO_INTEGRANTES }, (_, i) => {
          const h = integrantes[i];
          return (
            <li key={h?.id ?? `vacio-${i}`} className={styles.puesto}>
              {h ? (
                <>
                  <RetratoHeroe nombre={h.nombre} arte={h.arte} tipo="cuerpo" />
                  <span>{h.nombre}</span>
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => despachar({ tipo: "retirar", id: h.id })}
                    aria-label={`Retirar a ${h.nombre}`}
                  >
                    Retirar
                  </button>
                </>
              ) : (
                <span className={styles.vacio}>Puesto libre</span>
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
          <Link href="/ingresar">Ingresa</Link> para guardar el equipo y asignarlo.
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
