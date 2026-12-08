import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reglas de operación" };

// Página informativa SSG: no depende de datos ni de la sesión, así que se genera
// una vez en el build y se sirve como HTML estático (sin JavaScript propio que hidratar).
export const dynamic = "force-static";

export default function Reglas() {
  return (
    <main className="pagina">
      <p className="kicker">Manual del operador</p>
      <h1>Reglas de operación</h1>
      <section aria-labelledby="equipo">
        <h2 id="equipo">Un equipo</h2>
        <ul>
          <li>Entre 2 y 4 héroes distintos.</li>
          <li>Nombre de 3 a 60 caracteres.</li>
          <li>El servidor calcula coste, potencia y roles al guardar.</li>
        </ul>
      </section>
      <section aria-labelledby="mision">
        <h2 id="mision">Una misión</h2>
        <ul>
          <li>El coste del equipo no supera el presupuesto.</li>
          <li>El equipo cubre todos los roles requeridos.</li>
          <li>
            Potencia = redondear(Σ (fuerza + inteligencia + velocidad) / 3) y debe alcanzar el objetivo. El redondeo se
            hace una sola vez, después de sumar.
          </li>
        </ul>
      </section>
      <section aria-labelledby="roles">
        <h2 id="roles">Roles y permisos</h2>
        <p>
          Registrarse crea un <strong>operador</strong>, que forma equipos y los asigna. Un <strong>coordinador</strong>
          , habilitado por la docente, además publica misiones. La API verifica el permiso de cada operación: ocultar un
          botón no es seguridad.
        </p>
      </section>
    </main>
  );
}
