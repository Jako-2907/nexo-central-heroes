import type { Metadata } from "next";
import { Suspense } from "react";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { catalogoSchema, validar } from "../../../../packages/dominio/esquemas";
import { CatalogoCliente } from "../../components/CatalogoCliente";

export const metadata: Metadata = { title: "Catálogo" };

// Catálogo SSR: el componente de servidor consulta la API en cada petición y el HTML
// inicial ya trae las 18 tarjetas. Composición RSC: pasa los datos a un componente
// cliente que solo hidrata los filtros.
export default async function Catalogo() {
  const { heroes } = validar(catalogoSchema, await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <Suspense fallback={<p role="status">Preparando filtros…</p>}>
        <CatalogoCliente heroes={heroes} />
      </Suspense>
    </main>
  );
}
