import Image from "next/image";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { catalogoSchema, validar } from "../../../packages/dominio/esquemas";
import { nombreDeLugar } from "../../../packages/dominio/etiqueta";
import { MisionesCampana } from "../components/MisionesCampana";
import styles from "./page.module.css";

export default async function Campana() {
  const { heroes, misiones, lugares } = validar(catalogoSchema, await cargarCatalogoServidor(API_NEXO));

  return (
    <main>
      <section aria-labelledby="titulo-portada" className={styles.portada}>
        <Image src="/nexo/guardianes.webp" alt="" fill preload sizes="100vw" className={styles.imagen} />
        <div className={styles.texto}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana necesita <span>un equipo.</span>
          </h1>
          <p>
            Elige a quienes harán la diferencia.
            <br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          {misiones.length > 0 && (
            <a href="#misiones" className="boton-primario">
              Elegir una misión <span aria-hidden="true">↗</span>
            </a>
          )}
          <p className={styles.totales}>
            {heroes.length} agentes · {misiones.length} misiones
          </p>
        </div>
      </section>

      <section id="misiones" aria-labelledby="titulo-misiones" className={styles.operaciones}>
        <div className={styles.encabezado}>
          <div>
            <p className="kicker">01 / El objetivo</p>
            <h2 id="titulo-misiones">La ciudad no espera.</h2>
          </div>
          <p>
            Conoce el objetivo y sus condiciones.
            <br />
            Abre una misión antes de reunir a tu equipo.
          </p>
        </div>
        {misiones.length ? (
          <MisionesCampana
            misiones={misiones.map((mision) => ({
              mision,
              lugar: nombreDeLugar(lugares, mision.lugarId),
            }))}
          />
        ) : (
          <p>No hay misiones disponibles.</p>
        )}
      </section>
    </main>
  );
}
