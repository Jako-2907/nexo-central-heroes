# NEXO · Central de héroes

Reto 04 del Curso de Frontend (Universidad de Caldas): una central para explorar héroes, formar equipos, planear misiones y guardar operaciones por usuario, consumiendo **la API docente** `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`. Este repositorio es solo el frontend: no hay backend, base de datos ni autenticación de servidor propios.

- **Producción (Vercel, HTTPS):** https://nexo-central-heroes-gmqe.vercel.app
- **Commit desplegado:** ver `docs/despliegue.md`
- **Evidencias (29 temas):** [`docs/evidencias.md`](docs/evidencias.md)
- **Diseño y sustentación:** [`docs/diseno.md`](docs/diseno.md)

## Estructura

| Carpeta             | Qué contiene                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`          | App final en **Next.js** (App Router). Es lo que se publica en Vercel                                                           |
| `labs/vite`         | Laboratorio **React + Vite** (pasos 1–14): catálogo v1, hooks, reducer, medición WASM                                           |
| `labs/signals`      | Laboratorio aislado de **signals** (presupuesto y potencia derivados)                                                           |
| `wasm`              | `potencia.wat` → `potencia.wasm` (misma fórmula que JS, con fallback)                                                           |
| `packages/dominio`  | Tipos del contrato, esquemas Zod y reglas compartidas por Vite, Next y pruebas                                                  |
| `packages/estilos`  | Sistema de tokens (primitivos, semánticos, escalas, base) y contraste WCAG                                                      |
| `tests`             | Vitest (unidad, servicios con fetch simulado, componentes) y `tests/e2e` (Playwright)                                           |
| `scripts`           | `comprobarPublicacion`, verificación de producción e índice de evidencias                                                       |
| `docs`              | Instalación, decisiones (ADR), diseño, rendering, formatos, signals, WASM, performance, IA, despliegue, incidencias, evidencias |
| `.github/workflows` | CI: instalación reproducible, lint, typecheck, pruebas y build de los tres proyectos                                            |

## Instalación

Requiere **Node 22.12 o superior** y npm. Detalle y equivalentes en pnpm/Yarn: [`docs/instalacion.md`](docs/instalacion.md).

```sh
npm ci && npm test && npm run build      # raíz: dominio, estilos, laboratorio Vite y pruebas
cd apps/web && npm ci
cp .env.example .env.local               # NEXT_PUBLIC_NEXO_API (URL pública de la API v2)
npm run dev                              # http://localhost:3000
```

## Configuración de prueba (sin credenciales públicas)

La app no trae cuentas ni claves. Para probarla:

1. Abre `/ingresar`, escribe un alias propio (3–40 caracteres: minúsculas, números, `-`, `_`) y una clave exclusiva de 10 a 128 caracteres, y pulsa **Crear cuenta**. Se crea un **operador**.
2. La vista de coordinación necesita una segunda cuenta que la docente habilita como **coordinadora** (asunto «NEXO · cuenta coordinadora», solo el alias). Un operador que entra a `/coordinacion` e intenta publicar ve «Acceso denegado» (403).
3. Prueba de recorrido (Playwright) contra local o producción, con tu cuenta escrita solo en la terminal:

```sh
npx playwright install chromium
# PowerShell
$env:NEXO_URL="https://URL_PRODUCCION"; $env:NEXO_ALIAS="tu_alias"; $env:NEXO_CLAVE="tu-clave"; npx playwright test
```

No se guardan alias, claves ni tokens en el repositorio, el README ni las capturas.

## Flujo

`/ingresar` → `/` (misiones) → `/catalogo` y `/heroes/[id]` (explorar, filtrar, ficha) → `/formacion/[id]` (reclutar, validar requisitos, guardar, asignar) → recargar → `/equipos` (recuperar, editar con PATCH/PUT, eliminar, asignaciones) → `/coordinacion` (publicar misión, 403 para operadores).

## Licencia

Código MIT. Personajes e imágenes: recursos educativos de la API docente (ver [`docs/licencias.md`](docs/licencias.md)).
