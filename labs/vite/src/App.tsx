import { useMemo, useReducer, useState } from "react";
import { equipoReducer } from "@dominio/equipoReducer";
import { etiquetaMision } from "@dominio/etiqueta";
import { filtrarPorNombreYRol } from "@dominio/filtrar";
import { leerFiltros, serializarFiltros } from "@dominio/filtros";
import { comprobarRequisitos, resumirEquipo } from "@dominio/resumir";
import { sumarCreditos } from "@dominio/reclutar";
import { ROLES, type Heroe } from "@dominio/tipos";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const API = import.meta.env.VITE_API_URL ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

type Medicion = Awaited<ReturnType<typeof import("@dominio/potencia").medirPotencia>>;

export function App() {
  const { estado, reintentar, cancelar } = useCatalogo(API);
  const inicial = leerFiltros(window.location.search, ROLES);
  const [nombre, setNombre] = useState(inicial.nombre);
  const [rol, setRol] = useState(inicial.rol);
  const [ids, dispatch] = useReducer(equipoReducer, []);
  const [seleccion, setSeleccion] = useState<string>("");
  const [medicion, setMedicion] = useState<Medicion | null>(null);

  const heroes = useMemo(() => (estado.estado === "listo" ? estado.datos.heroes : []), [estado]);
  const mision = estado.estado === "listo" ? estado.datos.misiones[0] : undefined;
  const visibles = useMemo(() => filtrarPorNombreYRol(heroes, nombre, rol), [heroes, nombre, rol]);
  const integrantes = heroes.filter((h) => ids.includes(h.id));
  const resumen = resumirEquipo(integrantes);
  const etiqueta = etiquetaMision(mision);
  const enlace = `${window.location.pathname}?${serializarFiltros(nombre, rol)}`;

  const onReclutar = (heroe: Heroe) => {
    dispatch({ tipo: "añadir", id: heroe.id });
    setSeleccion(heroe.nombre);
  };

  // Import dinámico: el módulo de WASM y su medición solo se descargan al pulsar el botón
  // (en Network aparece un chunk aparte). Lo usa el paso 24.
  const medir = async () => {
    const { medirPotencia } = await import("@dominio/potencia");
    setMedicion(await medirPotencia("/potencia.wasm", integrantes.length ? integrantes : heroes.slice(0, 3)));
  };

  return (
    <main>
      <header>
        <p className="kicker">Reto 04 / Mi laboratorio</p>
        <h1>NEXO</h1>
        <p>Laboratorio Vite: catálogo v1, hooks, reducer y medición WASM.</p>
      </header>

      {estado.estado === "cargando" && (
        <button type="button" className="secundario" onClick={cancelar}>
          Cancelar carga
        </button>
      )}

      {estado.estado !== "listo" ? (
        <EstadoCatalogo
          estado={estado.estado}
          heroes={[]}
          error={estado.estado === "error" ? estado.mensaje : undefined}
          onReintentar={reintentar}
          onSeleccionar={() => {}}
        />
      ) : (
        <>
          <section className="panel superficie" aria-label="Equipo">
            <p className="kicker">
              {etiqueta.nombre} · presupuesto {etiqueta.presupuesto}
            </p>
            <h2>
              {ids.length} de 4 héroes {seleccion && `· último: ${seleccion}`}
            </h2>
            <p>
              {resumen.coste} créditos · {resumen.potencia} de potencia · {resumen.roles.join(", ") || "sin roles"}
            </p>
            <p>Créditos (rest): {sumarCreditos(...integrantes.map((h) => h.coste))}</p>
            {mision && (
              <p>{comprobarRequisitos(integrantes, mision).cumple ? "Cumple la misión" : "Aún no cumple la misión"}</p>
            )}
            <button type="button" className="secundario" onClick={() => dispatch({ tipo: "vaciar" })}>
              Vaciar equipo
            </button>{" "}
            <button type="button" className="secundario" onClick={() => void medir()}>
              Medir WASM vs JS
            </button>
            {medicion && (
              <p role="status">
                Motor: {medicion.origen} · carga {medicion.cargaMs.toFixed(2)} ms · cálculo{" "}
                {medicion.calculoMs.toFixed(2)} ms · JS {medicion.jsMs.toFixed(2)} ms · paridad{" "}
                {medicion.iguales ? "sí" : "no"} · potencia {medicion.potencia}
              </p>
            )}
          </section>

          <div className="controles">
            <label>
              Buscar por nombre
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </label>
            <label>
              Rol
              <select value={rol} onChange={(e) => setRol(e.target.value)}>
                <option value="">Todos</option>
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <a href={enlace}>Compartir filtros</a>
          </div>

          <h2>{visibles.length} héroes disponibles</h2>
          {visibles.length === 0 && (
            <EstadoCatalogo estado="listo" heroes={[]} onReintentar={reintentar} onSeleccionar={() => {}} />
          )}
          <ul className="catalogo">
            {visibles.map((heroe) => (
              <li key={heroe.id}>
                <TarjetaHeroe heroe={heroe} onReclutar={onReclutar} seleccionada={ids.includes(heroe.id)} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
