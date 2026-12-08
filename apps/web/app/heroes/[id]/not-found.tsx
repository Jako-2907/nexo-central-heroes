import Link from "next/link";

export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <p className="kicker">Error 404</p>
      <h1>Ese héroe no existe</h1>
      <p>El ID no es válido o la API respondió que no hay un héroe con ese número.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
