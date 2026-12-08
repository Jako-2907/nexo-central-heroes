// Se muestra mientras un segmento de servidor espera datos (streaming con Suspense).
export default function Cargando() {
  return (
    <main className="pagina" aria-busy="true">
      <p role="status">Cargando datos de Ciudad Nexo…</p>
      <div className="esqueleto" />
      <div className="esqueleto" />
    </main>
  );
}
