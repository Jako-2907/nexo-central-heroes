import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioAcceso } from "./FormularioAcceso";

export const metadata: Metadata = { title: "Ingresar" };

export default function Ingresar() {
  return (
    <main className="pagina">
      <p className="kicker">Acceso de operadores</p>
      <h1>Ingresar</h1>
      <p>
        Usa un alias propio y una clave exclusiva para este ejercicio, distinta de tus contraseñas personales. Crear
        cuenta siempre registra un operador.
      </p>
      <Suspense fallback={<p role="status">Preparando formulario…</p>}>
        <FormularioAcceso />
      </Suspense>
    </main>
  );
}
