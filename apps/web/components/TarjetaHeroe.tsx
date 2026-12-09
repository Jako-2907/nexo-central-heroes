import type { Heroe } from "../../../packages/dominio/tipos";
import Link from "next/link";
import { estadisticasDe } from "../../../packages/dominio/resumir";
import { EnlaceHeroe, rutaHeroe } from "./EnlaceHeroe";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  onCambiarSeleccion?: (heroe: Heroe) => void;
  deshabilitada?: boolean;
};

// Tarjeta de un héroe. Recibe los datos por props; no hace peticiones.
// En el catálogo solo enlaza al expediente; en formación además permite reclutar.
export function TarjetaHeroe({ heroe, seleccionada = false, onCambiarSeleccion, deshabilitada = false }: Props) {
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      {onCambiarSeleccion ? (
        <div className={styles.vista}>
          <span className={styles.insignia}>{heroe.rol}</span>
          <div className={styles.figura}>
            <RetratoHeroe nombre={heroe.nombre} arte={heroe.arte} tipo="cuerpo" />
          </div>
          {seleccionada ? (
            <span className={styles.enEquipo}>En tu equipo</span>
          ) : (
            <Link
              className={styles.expediente}
              href={rutaHeroe(heroe.id)}
              aria-label={`Ver expediente de ${heroe.nombre}`}
            >
              Ver expediente ↗
            </Link>
          )}
        </div>
      ) : (
        <RetratoHeroe nombre={heroe.nombre} arte={heroe.arte} />
      )}
      <div className={styles.cuerpo}>
        <p className={styles.rol}>
          {onCambiarSeleccion ? (heroe.poder ?? heroe.rol) : `${heroe.rol} · ${heroe.coste} créditos`}
        </p>
        <div className={styles.identidad}>
          <h3 className={styles.nombre}>{onCambiarSeleccion ? heroe.nombre : <EnlaceHeroe heroe={heroe} />}</h3>
          {onCambiarSeleccion && (
            <p className={styles.coste}>
              {heroe.coste} <small>créditos</small>
            </p>
          )}
        </div>
        <dl className={onCambiarSeleccion ? styles.medidores : styles.estadisticas}>
          {estadisticasDe(heroe).map(([nombre, valor]) => (
            <div key={nombre}>
              <dt>{nombre}</dt>
              <dd>
                {valor}
                {onCambiarSeleccion && <meter min={0} max={100} value={valor} aria-label={nombre} />}
              </dd>
            </div>
          ))}
        </dl>
        {onCambiarSeleccion && (
          <button
            type="button"
            className={`boton-secundario ${styles.reclutar}`}
            aria-label={seleccionada ? `En equipo · retirar a ${heroe.nombre}` : "Reclutar"}
            onClick={() => onCambiarSeleccion(heroe)}
            disabled={deshabilitada && !seleccionada}
          >
            {seleccionada ? "✓ En equipo · retirar" : "+ Reclutar agente"}
          </button>
        )}
      </div>
    </article>
  );
}
