// Base de la API docente. Se configura por ambiente con NEXT_PUBLIC_NEXO_API
// (.env.local en desarrollo, variable de entorno en Vercel). No es un secreto.
export const API_NEXO = (
  process.env.NEXT_PUBLIC_NEXO_API ?? "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
).replace(/\/+$/, "");
