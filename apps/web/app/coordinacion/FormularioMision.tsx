"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSesion } from "../../context/sesion";
import { cacheMisiones, lugares as apiLugares, misiones } from "../../lib/clienteNexo";
import { esErrorApi, solicitar } from "../../lib/http";
import { mensajeDeError } from "../../lib/errores";
import { misionEntradaSchema, type DatosMision } from "../../lib/formulario";
import { guardarPublicacion } from "../../lib/misionesPublicadas";
import { catalogoSchema, validar } from "../../../../packages/dominio/esquemas";
import { ROLES, type Lugar } from "../../../../packages/dominio/tipos";

type Resultado =
  { tipo: "ok"; texto: string; id: number } | { tipo: "pendiente" | "denegado" | "error"; texto: string } | null;

export function FormularioMision() {
  const { sesion, restaurando, revisarError } = useSesion();
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [errorLugares, setErrorLugares] = useState("");
  const [resultado, setResultado] = useState<Resultado>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DatosMision>({
    resolver: zodResolver(misionEntradaSchema),
    defaultValues: { nombre: "", presupuesto: 100, objetivo: 180, rolesRequeridos: [] },
  });

  useEffect(() => {
    apiLugares
      .todos()
      .then(setLugares)
      .catch((e: unknown) => setErrorLugares(mensajeDeError(e)));
  }, []);

  if (restaurando) return <p role="status">Comprobando la sesión…</p>;
  if (!sesion)
    return (
      <p>
        <Link href="/ingresar?volver=/coordinacion">Ingresa</Link> con una cuenta coordinadora para publicar misiones.
      </p>
    );

  const publicar = handleSubmit(async (datos) => {
    setResultado(null);
    try {
      const mision = await misiones.publicar(sesion.token, datos);
      cacheMisiones.invalidar();
      reset();
      let guardada = false;
      try {
        guardarPublicacion(sesion.usuario.id, mision);
        guardada = true;
      } catch {
        // La publicación remota puede completarse aunque el navegador bloquee el almacenamiento.
      }
      const visible = await solicitar("/catalogo", { cache: "no-store" })
        .then((datos) => validar(catalogoSchema, datos).misiones.some(({ id }) => id === mision.id))
        .catch(() => false);
      setResultado(
        visible
          ? { tipo: "ok", texto: `Misión publicada: «${mision.nombre}» (ID ${mision.id}).`, id: mision.id }
          : guardada
            ? { tipo: "ok", texto: `Misión creada: «${mision.nombre}» (ID ${mision.id}).`, id: mision.id }
            : {
                tipo: "pendiente",
                texto: `«${mision.nombre}» (ID ${mision.id}): visibilidad en Campaña sin confirmar.`,
              },
      );
    } catch (e) {
      revisarError(e);
      if (esErrorApi(e) && e.status === 403)
        setResultado({
          tipo: "denegado",
          texto: "Acceso denegado: solo una cuenta coordinadora puede publicar misiones.",
        });
      else setResultado({ tipo: "error", texto: mensajeDeError(e) });
    }
  });

  return (
    <form onSubmit={(e) => void publicar(e)} noValidate className="superficie" style={{ padding: "var(--espacio-6)" }}>
      {sesion.usuario.rol !== "coordinador" && (
        <p role="note">
          Tu cuenta es operadora. Puedes intentar publicar, pero la API responderá 403 (acceso denegado).
        </p>
      )}
      <div className="campo">
        <label htmlFor="mision-nombre">Nombre de la misión</label>
        <input id="mision-nombre" {...register("nombre")} aria-invalid={Boolean(errors.nombre)} />
        {errors.nombre && <p className="error-campo">{errors.nombre.message}</p>}
      </div>
      <div className="campo">
        <label htmlFor="mision-lugar">Lugar</label>
        <select
          id="mision-lugar"
          {...register("lugarId", { valueAsNumber: true })}
          aria-invalid={Boolean(errors.lugarId)}
        >
          <option value="">Elige un lugar</option>
          {lugares.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nombre}
            </option>
          ))}
        </select>
        {errorLugares && <p role="alert">{errorLugares}</p>}
        {errors.lugarId && <p className="error-campo">{errors.lugarId.message}</p>}
      </div>
      <div className="campo">
        <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
        <input
          id="mision-presupuesto"
          type="number"
          {...register("presupuesto", { valueAsNumber: true })}
          aria-invalid={Boolean(errors.presupuesto)}
        />
        {errors.presupuesto && <p className="error-campo">{errors.presupuesto.message}</p>}
      </div>
      <div className="campo">
        <label htmlFor="mision-objetivo">Objetivo de potencia (1 a 400)</label>
        <input
          id="mision-objetivo"
          type="number"
          {...register("objetivo", { valueAsNumber: true })}
          aria-invalid={Boolean(errors.objetivo)}
        />
        {errors.objetivo && <p className="error-campo">{errors.objetivo.message}</p>}
      </div>
      <fieldset className="campo">
        <legend>Roles requeridos</legend>
        {ROLES.map((rol) => (
          <label key={rol}>
            <input type="checkbox" value={rol} {...register("rolesRequeridos")} /> {rol}
          </label>
        ))}
        {errors.rolesRequeridos && <p className="error-campo">{errors.rolesRequeridos.message}</p>}
      </fieldset>
      <button type="submit" className="boton-primario" disabled={isSubmitting}>
        {isSubmitting ? "Publicando…" : "Publicar misión"}
      </button>
      {resultado && <p role={resultado.tipo === "ok" ? "status" : "alert"}>{resultado.texto}</p>}
      {resultado?.tipo === "ok" && (
        <a href={`/?mision=${resultado.id}#mision-${resultado.id}`}>Ver la misión publicada en Campaña</a>
      )}
    </form>
  );
}
