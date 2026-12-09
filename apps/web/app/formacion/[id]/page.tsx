import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { misiones } from "../../../lib/clienteNexo";
import { esErrorApi } from "../../../lib/http";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { API_NEXO } from "../../../lib/config";
import { catalogoSchema, validar } from "../../../../../packages/dominio/esquemas";
import type { Mision } from "../../../../../packages/dominio/tipos";
import { Planificador } from "../../../components/Planificador";

type Props = { params: Promise<{ id: string }> };

async function cargarMision(idTexto: string): Promise<Mision> {
  const id = Number(idTexto);
  if (!Number.isInteger(id) || id <= 0) notFound();
  try {
    return await misiones.obtener(id);
  } catch (error) {
    if (esErrorApi(error) && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Formación · misión ${id}` };
}

// La misión y los datos iniciales del arsenal se cargan en el servidor. El cliente
// conserva la carga paginada para reintentos y actualizaciones.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const [mision, heroesIniciales] = await Promise.all([
    cargarMision(id),
    cargarCatalogoServidor(API_NEXO, AbortSignal.timeout(5_000))
      .then((catalogo) => validar(catalogoSchema, catalogo).heroes)
      .catch(() => undefined),
  ]);
  return (
    <main className="tema-formacion">
      <Suspense fallback={<p role="status">Preparando la formación…</p>}>
        <Planificador mision={mision} heroesIniciales={heroesIniciales} />
      </Suspense>
    </main>
  );
}
