# Instalación reproducible

Usa Node.js 22.12 o superior. El workflow usa Node 24. Los tres proyectos tienen un `package-lock.json` independiente.

```sh
npm ci
npm ci --prefix apps/web
npm ci --prefix labs/signals
npm run dev
```

Desde la raíz, `npm run dev` abre la aplicación principal Next.js. En terminales separadas, `npm run dev:vite` abre el laboratorio Vite y `npm --prefix labs/signals run dev` arranca signals. Cada comando imprime su URL. Copia el archivo `.env.example` junto a cada proyecto si necesitas cambiar la API de ejemplo. Vite usa `VITE_API_URL` para v1 y Next.js usa `NEXT_PUBLIC_NEXO_API` para v2.

Verificación desde la raíz: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` y `npm run evidencias`. Para los otros builds ejecuta `npm --prefix apps/web run build` y `npm --prefix labs/signals run build`.

Equivalentes al ejecutar dentro de cada proyecto: `pnpm install` y `pnpm run dev`, o `yarn install` y `yarn dev`. Estos gestores generarían su propio lockfile. El repositorio y CI usan `npm ci` para respetar las versiones de npm.
