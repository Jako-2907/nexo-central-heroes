"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { leerFiltros, serializarFiltros } from "../../../packages/dominio/filtros";
import { ROLES } from "../../../packages/dominio/tipos";
import styles from "./FiltrosCatalogo.module.css";

// Filtros en la URL: se pueden compartir y sobreviven a recargar.
export function useFiltrosUrl() {
  const parametros = useSearchParams();
  const router = useRouter();
  const ruta = usePathname();
  const filtros = leerFiltros(new URLSearchParams(parametros.toString()), ROLES);
  const cambiar = useCallback(
    (nombre: string, rol: string) => {
      router.replace(`${ruta}?${serializarFiltros(nombre, rol)}`, { scroll: false });
    },
    [router, ruta],
  );
  return { ...filtros, cambiar };
}

type Props = { nombre: string; rol: string; onCambiar: (nombre: string, rol: string) => void; total: number };

export function FiltrosCatalogo({ nombre, rol, onCambiar, total }: Props) {
  return (
    <form className={styles.filtros} role="search" onSubmit={(e) => e.preventDefault()}>
      <label>
        Buscar por nombre
        <input type="search" value={nombre} onChange={(e) => onCambiar(e.target.value, rol)} />
      </label>
      <label>
        Rol
        <select value={rol} onChange={(e) => onCambiar(nombre, e.target.value)}>
          <option value="">Todos</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <p aria-live="polite" className={styles.total}>
        {total} héroes
      </p>
    </form>
  );
}
