// Lee docs/evidencias.md y comprueba con revisarEntrega que los 29 temas tengan
// ruta, símbolo y prueba. Además verifica que cada ruta citada exista en el repositorio.
import { existsSync, readFileSync } from "node:fs";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";

const texto = readFileSync(new URL("../docs/evidencias.md", import.meta.url), "utf8");
const secciones = texto.split(/^## /m).slice(1);
const evidencias: Evidencia[] = [];
const rutasInexistentes: string[] = [];

for (const seccion of secciones) {
  const paso = Number(/^(\d+)\./.exec(seccion)?.[1]);
  const ruta = /\*\*Ruta:\*\*\s*`([^`]+)`/.exec(seccion)?.[1] ?? "";
  const simbolo = /\*\*Símbolo:\*\*\s*`([^`]+)`/.exec(seccion)?.[1] ?? "";
  const prueba = /\*\*Prueba:\*\*\s*(.+)/.exec(seccion)?.[1] ?? "";
  if (ruta && !existsSync(new URL(`../${ruta}`, import.meta.url))) rutasInexistentes.push(ruta);
  evidencias.push({ paso, ruta, simbolo, prueba });
}

const resultado = revisarEntrega(evidencias);
console.log(JSON.stringify({ ...resultado, rutasInexistentes }, null, 2));
process.exit(resultado.lista && rutasInexistentes.length === 0 ? 0 : 1);
