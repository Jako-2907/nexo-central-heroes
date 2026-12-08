import type { Metadata } from "next";
import { GestionEquipos } from "./GestionEquipos";

export const metadata: Metadata = { title: "Mis equipos" };

// La página es de servidor; la gestión necesita el token en memoria, así que vive en un componente cliente.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <GestionEquipos />
    </main>
  );
}
