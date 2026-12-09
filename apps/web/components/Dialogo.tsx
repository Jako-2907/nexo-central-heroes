"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./Dialogo.module.css";

type Props = {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  amplio?: boolean;
  children: ReactNode;
};

// Diálogo modal accesible sobre <dialog> nativo: showModal() atrapa el foco y vuelve
// inerte el resto de la página; Escape lo cierra; al cerrar el foco vuelve al
// elemento que lo abrió.
export function Dialogo({ abierto, titulo, onCerrar, amplio = false, children }: Props) {
  const idTitulo = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialogo.showModal();
    } else if (!abierto && dialogo.open) {
      dialogo.close();
    }
  }, [abierto]);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    const alCerrar = () => {
      opener.current?.focus();
      onCerrar();
    };
    dialogo.addEventListener("close", alCerrar);
    return () => dialogo.removeEventListener("close", alCerrar);
  }, [onCerrar]);

  return (
    <dialog ref={ref} className={`${styles.dialogo} ${amplio ? styles.amplio : ""}`} aria-labelledby={idTitulo}>
      <div className={styles.cabecera}>
        <h2 id={idTitulo}>{titulo}</h2>
        <button type="button" className="boton-secundario" onClick={() => ref.current?.close()}>
          Cerrar
        </button>
      </div>
      {children}
    </dialog>
  );
}
