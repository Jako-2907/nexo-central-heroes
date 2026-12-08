import Image from "next/image";
import Link from "next/link";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { catalogoSchema, validar } from "../../../packages/dominio/esquemas";
import { etiquetaMision, nombreDeLugar } from "../../../packages/dominio/etiqueta";
import styles from "./page.module.css";

// Campaña (componente de servidor, SSR): las misiones se consultan en cada petición
// porque un coordinador puede publicar misiones nuevas en cualquier momento.
export default async function Campana() {
  const catalogo = validar(catalogoSchema, await cargarCatalogoServidor(API_NEXO));
  const [primera] = catalogo.misiones;

  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada" className={styles.portada}>
        <div className={styles.texto}>
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana necesita <span>un equipo.</span>
          </h1>
          <p>Elige a quienes harán la diferencia. Forma tu escuadrón. Protege la ciudad.</p>
          {primera && (
            <Link href={`/formacion/${primera.id}`} className="boton-primario">
              Elegir una misión
            </Link>
          )}
        </div>
        <Image
          src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
          alt="Tres guardianes de NEXO frente a Ciudad Nexo al anochecer"
          width={1200}
          height={800}
          priority
          sizes="(max-width: 56rem) 100vw, 55vw"
          className={styles.imagen}
        />
      </section>

      <section aria-labelledby="titulo-misiones">
        <p className="kicker">
          {catalogo.heroes.length} agentes · {catalogo.misiones.length} misiones
        </p>
        <h2 id="titulo-misiones">Misiones disponibles</h2>
        <ul className={styles.misiones}>
          {catalogo.misiones.map((mision) => {
            const { nombre, presupuesto } = etiquetaMision(mision);
            return (
              <li key={mision.id} className="superficie">
                <p className="kicker">
                  {nombreDeLugar(catalogo.lugares, mision.lugarId)} · {mision.riesgo ?? "Riesgo sin definir"}
                </p>
                <h3>{nombre}</h3>
                {mision.descripcion && <p>{mision.descripcion}</p>}
                <dl className="lista-datos">
                  <div>
                    <dt>Presupuesto</dt>
                    <dd>{presupuesto}</dd>
                  </div>
                  <div>
                    <dt>Objetivo</dt>
                    <dd>{mision.objetivo}</dd>
                  </div>
                  <div>
                    <dt>Roles</dt>
                    <dd>{mision.rolesRequeridos.join(" · ")}</dd>
                  </div>
                </dl>
                <Link href={`/formacion/${mision.id}`}>Preparar «{nombre}»</Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
