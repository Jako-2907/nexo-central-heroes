import type { Heroe } from "../../../packages/dominio/tipos";
import { estadisticasDe } from "../../../packages/dominio/resumir";

type Props = { heroe: Heroe; onReclutar: (heroe: Heroe) => void; seleccionada?: boolean };

// Paso 2 · Primer componente: recibe datos por props y avisa al padre con un callback.
export function TarjetaHeroe({ heroe, onReclutar, seleccionada = false }: Props) {
  const arte = heroe.arte;
  return (
    <article className="tarjeta superficie" aria-current={seleccionada || undefined}>
      {arte && (
        <div
          className="retrato"
          role="img"
          aria-label={`Retrato de ${heroe.nombre}`}
          style={{
            backgroundImage: `url(${arte.retrato})`,
            backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
            backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
          }}
        />
      )}
      <div className="ficha">
        <p className="kicker">{heroe.rol}</p>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>
        <dl>
          {estadisticasDe(heroe).map(([nombre, valor]) => (
            <div key={nombre}>
              <dt>{nombre}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="boton-primario" onClick={() => onReclutar(heroe)}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
