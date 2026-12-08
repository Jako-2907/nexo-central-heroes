import Link from "next/link";

export default function MisionNoEncontrada() {
  return (
    <main className="pagina">
      <p className="kicker">Error 404</p>
      <h1>Esa misión no existe</h1>
      <Link href="/">Volver a la campaña</Link>
    </main>
  );
}
