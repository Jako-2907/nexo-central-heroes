import type { ArteHeroe } from "../../../packages/dominio/tipos";
import styles from "./RetratoHeroe.module.css";

type Props = { nombre: string; arte?: ArteHeroe; tipo?: "retrato" | "cuerpo" };

const atlasLocales = new Map([
  ["https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/agentes.png", "/nexo/agentes.webp"],
  ["https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/cuerpos-completos.png", "/nexo/cuerpos-completos.webp"],
]);

// Recorta un personaje del atlas 6 × 3 con background-position. Todo el catálogo comparte
// una sola imagen (una petición, ya cacheada por el navegador) en vez de 18 archivos.
export function RetratoHeroe({ nombre, arte, tipo = "retrato" }: Props) {
  if (!arte) return <div className={styles.vacio} aria-hidden="true" />;
  const url = tipo === "cuerpo" ? (arte.cuerpoCompleto ?? arte.retrato) : arte.retrato;
  const x = arte.columnas > 1 ? (arte.columna / (arte.columnas - 1)) * 100 : 0;
  const y = arte.filas > 1 ? (arte.fila / (arte.filas - 1)) * 100 : 0;
  return (
    <div
      className={styles.retrato}
      role="img"
      aria-label={tipo === "cuerpo" ? `Cuerpo completo de ${nombre}` : `Retrato de ${nombre}`}
      style={{
        backgroundImage: `url(${JSON.stringify(atlasLocales.get(url) ?? url)})`,
        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
        backgroundPosition: `${x}% ${y}%`,
      }}
    />
  );
}
