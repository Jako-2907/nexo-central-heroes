import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="pagina">
      <p className="kicker">Error 404</p>
      <h1>Esta ruta no existe</h1>
      <p>
        <Link href="/">Volver a la campaña</Link>
      </p>
    </main>
  );
}
