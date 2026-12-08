import type { Heroe } from "../../../packages/dominio/tipos";
import { estadisticasDe } from "../../../packages/dominio/resumir";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  onReclutar?: (heroe: Heroe) => void;
  deshabilitada?: boolean;
};

// Tarjeta de un héroe. Recibe los datos por props; no hace peticiones.
// En el catálogo solo enlaza al expediente; en formación además permite reclutar.
export function TarjetaHeroe({ heroe, seleccionada = false, onReclutar, deshabilitada = false }: Props) {
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <RetratoHeroe nombre={heroe.nombre} arte={heroe.arte} />
      <div className={styles.cuerpo}>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h3>
        <dl className={styles.estadisticas}>
          {estadisticasDe(heroe).map(([nombre, valor]) => (
            <div key={nombre}>
              <dt>{nombre}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        {onReclutar && (
          <button
            type="button"
            className="boton-primario"
            onClick={() => onReclutar(heroe)}
            disabled={deshabilitada || seleccionada}
            aria-pressed={seleccionada}
          >
            {seleccionada ? "En el equipo" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
