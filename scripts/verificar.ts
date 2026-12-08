// Uso: NEXO_URL=https://tu-app.vercel.app npx tsx scripts/verificar.ts
// (o npm run verificar). La URL de la API se toma de NEXT_PUBLIC_NEXO_API o de la v2 docente.
import { comprobarPublicacion } from "./comprobarPublicacion";

const frontend = process.env.NEXO_URL;
const api = process.env.NEXT_PUBLIC_NEXO_API ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

if (!frontend) {
  console.error("Define NEXO_URL con la URL publicada del frontend.");
  process.exit(2);
}

const resultado = await comprobarPublicacion(frontend, api);
console.log(
  JSON.stringify({ fecha: new Date().toISOString(), urlFrontend: frontend, urlApi: api, ...resultado }, null, 2),
);
process.exit(resultado.lista ? 0 : 1);
