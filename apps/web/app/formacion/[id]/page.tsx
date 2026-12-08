import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { misiones } from "../../../lib/clienteNexo";
import { esErrorApi } from "../../../lib/http";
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

// Formación de un equipo para una misión. La misión se resuelve en el servidor (SSR);
// el planificador es CSR. La clase tema-formacion cambia el acento a dorado en todo
// lo que está dentro, sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const mision = await cargarMision(id);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones · misión {mision.id}</p>
      <h1>{mision.nombre}</h1>
      <p>
        Presupuesto {mision.presupuesto} · objetivo {mision.objetivo} · roles {mision.rolesRequeridos.join(", ")}
      </p>
      <Suspense fallback={<p role="status">Preparando la formación…</p>}>
        <Planificador mision={mision} />
      </Suspense>
    </main>
  );
}
