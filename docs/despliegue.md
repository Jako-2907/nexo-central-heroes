# Despliegue de NEXO

El sitio publicado responde en https://nexo-central-heroes-gmqe.vercel.app. La variable pública de la app es `NEXT_PUBLIC_NEXO_API` y apunta a `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`.

El 8 de diciembre de 2026, hora de Colombia, se ejecutó `npm run verificar` con esa URL en `NEXO_URL`. El script devolvió `lista: true`, HTTP 200 del frontend y HTTP 200 de la API.

En un contexto nuevo de Playwright, `/equipos` pidió ingresar, `/heroes/3`, `/formacion/1` y `/catalogo` abrieron directamente y cargaron al recargar, y `/heroes/999` mostró «Ese héroe no existe». El App Router puede enviar HTTP 200 si ya inició la transmisión de la página. [Documentación de Next.js](https://nextjs.org/docs/app/api-reference/file-conventions/not-found)

La comprobación autenticada de Playwright requiere una cuenta de prueba propia mediante `NEXO_ALIAS` y `NEXO_CLAVE`. Quedan por registrar el commit de la versión que incluya estas evidencias, una ejecución autenticada, el ensayo de rollback y los enlaces de CI. El despliegue existente se mantuvo durante la revisión.
