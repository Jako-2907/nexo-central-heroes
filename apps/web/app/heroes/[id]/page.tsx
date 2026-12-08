import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { heroes } from "../../../lib/clienteNexo";
import { esErrorApi } from "../../../lib/http";
import { estadisticasDe, mediaHeroe } from "../../../../../packages/dominio/resumir";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { RetratoHeroe } from "../../../components/RetratoHeroe";
import styles from "./page.module.css";

type Props = { params: Promise<{ id: string }> };

async function cargar(idTexto: string): Promise<Heroe> {
  const id = Number(idTexto);
  if (!Number.isInteger(id) || id <= 0) notFound();
  try {
    return await heroes.obtener(id);
  } catch (error) {
    if (esErrorApi(error) && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const h = await cargar(id);
    return { title: `${h.nombre} · Expediente` };
  } catch {
    return { title: "Expediente" };
  }
}

// Expediente de un héroe: ruta dinámica que funciona al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const heroe = await cargar(id);
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <div className={styles.expediente}>
        <RetratoHeroe nombre={heroe.nombre} arte={heroe.arte} tipo="cuerpo" />
        <div>
          <p className="kicker">
            {heroe.rol} · {heroe.poder ?? "Poder reservado"}
          </p>
          <h1>{heroe.nombre}</h1>
          {heroe.descripcion && <p>{heroe.descripcion}</p>}
          <dl className={styles.estadisticas}>
            {estadisticasDe(heroe).map(([nombre, valor]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>
                  <meter min={0} max={100} value={valor} aria-label={`${nombre}: ${valor}`} /> {valor}
                </dd>
              </div>
            ))}
            <div>
              <dt>Coste</dt>
              <dd>{heroe.coste} créditos</dd>
            </div>
            <div>
              <dt>Aporte de potencia</dt>
              <dd>{mediaHeroe(heroe).toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </main>
  );
}
