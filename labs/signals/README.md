# Laboratorio · Reactividad y signals (paso 23)

Proyecto Vite + React aislado (creado con `npm create vite@latest labs/signals -- --template react-ts`).

- `src/presupuesto.ts` → `crearPresupuesto(limite)`: `costes` (signal), `disponible` y `potencia` (computed), `añadir` y `retirar` sin mutar.
- `src/App.tsx` → compara un panel con signals y otro con `useState`, con contador de renders.
- `src/presupuesto.test.ts` → pruebas con Vitest.

```sh
npm ci
npm run dev        # laboratorio
npx vitest run     # pruebas
npm run lint && npm run build
```

Análisis y medición: [`docs/signals.md`](../../docs/signals.md).
