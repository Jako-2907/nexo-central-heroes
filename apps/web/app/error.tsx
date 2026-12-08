"use client";

// Límite de error de la app: captura fallos de carga en componentes de servidor y
// permite reintentar ese segmento sin recargar toda la página.
export default function ErrorApp({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="pagina">
      <div role="alert">
        <h1>Conexión interrumpida</h1>
        <p>No pudimos comunicarnos con la API docente. {error.message}</p>
        <button type="button" className="boton-primario" onClick={reset}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
