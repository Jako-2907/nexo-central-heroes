"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { filtrarPorNombreYRol } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { FiltrosCatalogo, useFiltrosUrl } from "./FiltrosCatalogo";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Componente cliente: recibe del servidor (RSC) los 18 héroes ya renderizados en el HTML
// y solo hidrata el filtrado por nombre y rol, que vive en la URL.
export function CatalogoCliente({ heroes }: { heroes: Heroe[] }) {
  const { nombre, rol, cambiar } = useFiltrosUrl();
  const router = useRouter();
  const [actualizando, iniciar] = useTransition();
  const visibles = filtrarPorNombreYRol(heroes, nombre, rol);

  return (
    <>
      <FiltrosCatalogo nombre={nombre} rol={rol} onCambiar={cambiar} total={visibles.length} />
      <button type="button" className="boton-secundario" onClick={() => iniciar(() => router.refresh())}>
        {actualizando ? "Actualizando…" : "Actualizar catálogo"}
      </button>
      {visibles.length === 0 ? (
        <p className="vacio">Sin héroes que coincidan con los filtros.</p>
      ) : (
        <ul className="rejilla">
          {visibles.map((heroe) => (
            <li key={heroe.id}>
              <TarjetaHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
