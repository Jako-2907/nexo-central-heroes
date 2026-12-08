"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { mensajeDeError } from "../lib/errores";
import styles from "./Cabecera.module.css";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
  { href: "/reglas", texto: "Reglas" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, salir } = useSesion();
  const { despachar } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [error, setError] = useState("");
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  const onSalir = async () => {
    setSaliendo(true);
    setError("");
    try {
      await salir();
      despachar({ tipo: "vaciar" });
      router.push("/ingresar");
    } catch (e) {
      // Fallo de red: el servidor no confirmó el cierre. Se conserva la sesión y se permite reintentar.
      setError(`${mensajeDeError(e)} Pulsa Salir para reintentar.`);
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <header className={styles.cabecera}>
      <Link href="/" className={styles.marca}>
        NEXO <span>Operations network</span>
      </Link>
      <nav aria-label="Principal" className={styles.nav}>
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className={styles.sesion}>
          <span>
            {sesion.usuario.usuario} <small>· {sesion.usuario.rol}</small>
          </span>
          <button type="button" className="boton-primario" onClick={() => void onSalir()} disabled={saliendo}>
            Salir
          </button>
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
