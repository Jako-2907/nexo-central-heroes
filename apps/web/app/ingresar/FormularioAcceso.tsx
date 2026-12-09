"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { iniciarSesion, registrarUsuario } from "../../lib/autenticacion";
import { esErrorApi } from "../../lib/http";
import { mensajeDeError } from "../../lib/errores";
import { credencialesSchema } from "../../lib/formulario";
import { useSesion } from "../../context/sesion";
import styles from "./ingresar.module.css";

type Datos = z.infer<typeof credencialesSchema>;

// Destino seguro tras ingresar: solo rutas internas (evita redirecciones abiertas).
const destinoSeguro = (valor: string | null) =>
  valor && /^\/(?!\/)/.test(valor) && !valor.includes("\\") ? valor : "/";

export function FormularioAcceso() {
  const { sesion, guardarSesion } = useSesion();
  const router = useRouter();
  const parametros = useSearchParams();
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [errorApi, setErrorApi] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Datos>({ resolver: zodResolver(credencialesSchema) });

  // El modo sale del botón que envió el formulario (Ingresar o Crear cuenta); Enter usa Ingresar.
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    setErrorApi("");
    const boton = (e.nativeEvent as SubmitEvent).submitter;
    const elegido = boton instanceof HTMLElement && boton.dataset.modo === "registro" ? "registro" : "login";
    setModo(elegido);
    return handleSubmit((datos) => acceder(elegido, datos))(e);
  };

  const acceder = async (elegido: "login" | "registro", datos: Datos) => {
    try {
      const nueva = elegido === "login" ? await iniciarSesion(datos) : await registrarUsuario(datos);
      guardarSesion(nueva);
      router.push(destinoSeguro(parametros.get("volver")));
    } catch (e) {
      if (esErrorApi(e) && e.status === 401) setErrorApi("Alias o clave incorrectos.");
      else if (esErrorApi(e) && e.status === 409) setErrorApi("Ese alias ya está registrado. Elige otro.");
      else setErrorApi(mensajeDeError(e));
    }
  };

  return (
    <form onSubmit={(e) => void enviar(e)} noValidate className={`${styles.formulario} superficie`}>
      {sesion && (
        <p role="status">Ya tienes una sesión como {sesion.usuario.usuario}. Puedes ingresar con otra cuenta.</p>
      )}
      <div className="campo">
        <label htmlFor="alias">Alias</label>
        <input
          id="alias"
          autoComplete="username"
          {...register("usuario")}
          aria-invalid={Boolean(errors.usuario)}
          aria-describedby={errors.usuario ? "error-alias" : undefined}
        />
        {errors.usuario && (
          <p id="error-alias" className="error-campo">
            {errors.usuario.message}
          </p>
        )}
      </div>
      <div className="campo">
        <label htmlFor="clave">Clave</label>
        <input
          id="clave"
          type="password"
          autoComplete={modo === "login" ? "current-password" : "new-password"}
          {...register("clave")}
          aria-invalid={Boolean(errors.clave)}
          aria-describedby={errors.clave ? "error-clave" : undefined}
        />
        {errors.clave && (
          <p id="error-clave" className="error-campo">
            {errors.clave.message}
          </p>
        )}
      </div>
      {errorApi && <p role="alert">{errorApi}</p>}
      <div className="acciones">
        <button type="submit" className="boton-primario" disabled={isSubmitting} data-modo="login">
          {isSubmitting && modo === "login" ? "Ingresando…" : "Ingresar"}
        </button>
        <button type="submit" className="boton-secundario" disabled={isSubmitting} data-modo="registro">
          {isSubmitting && modo === "registro" ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </div>
    </form>
  );
}
