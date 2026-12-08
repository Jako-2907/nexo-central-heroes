// Paso 12 · Componentes UI modernos: los cuatro estados del catálogo, accesibles.
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") return <p role="status">Buscando héroes…</p>;
  if (props.estado === "error")
    return (
      <div role="alert">
        <p>{props.error ?? "Conexión interrumpida"}</p>
        <button type="button" className="boton-primario" onClick={props.onReintentar}>
          Reintentar
        </button>
      </div>
    );
  if (props.heroes.length === 0) return <p>Sin héroes</p>;
  return (
    <ul aria-label="Héroes" className="lista-simple">
      {props.heroes.map((heroe) => (
        <li key={heroe.id}>
          <button type="button" className="secundario" onClick={() => props.onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
