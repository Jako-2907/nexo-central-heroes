# Evidencias del taller NEXO

Evidencias del espacio de trabajo. `npm test` pasó 120 pruebas en 9 archivos. Las pruebas con HTTP simulado verifican el contrato.

## 1. Instalación reproducible desde el lockfile

**Ruta:** `docs/instalacion.md`

**Símbolo:** `npm ci`

**Prueba:** Las tres instalaciones con npm ci terminaron correctamente. El laboratorio se compila desde la raíz.

## 2. Renderizar y seleccionar héroes en React

**Ruta:** `labs/vite/src/TarjetaHeroe.tsx`

**Símbolo:** `TarjetaHeroe`

**Prueba:** El build raíz generó dist/index.html. App conecta la selección con el equipo.

## 3. Modelar carga y validar datos externos

**Ruta:** `packages/dominio/estado.ts`

**Símbolo:** `EstadoCarga`

**Prueba:** tests/dominio.test.ts comprueba que el esquema rechaza un catálogo inválido. La unión obliga a distinguir los estados.

## 4. Buscar héroes por texto

**Ruta:** `packages/dominio/filtrar.ts`

**Símbolo:** `filtrarHeroes`

**Prueba:** tests/dominio.test.ts cubre el filtro. Se normaliza el texto para la búsqueda.

## 5. Recorrer integrantes para sumar coste y calcular potencia y roles

**Ruta:** `packages/dominio/resumir.ts`

**Símbolo:** `resumirEquipo`

**Prueba:** tests/dominio.test.ts cubre el resumen y los requisitos. El redondeo de potencia se aplica al total.

## 6. Actualizar el equipo de forma inmutable y acumular créditos con rest

**Ruta:** `packages/dominio/reclutar.ts`

**Símbolo:** `reclutar`

**Prueba:** tests/dominio.test.ts comprueba duplicados, límite y sumarCreditos. Se crea otro array al incorporar un héroe.

## 7. Manejar valores opcionales al mostrar una misión

**Ruta:** `packages/dominio/etiqueta.ts`

**Símbolo:** `etiquetaMision`

**Prueba:** tests/dominio.test.ts cubre valores ausentes. Se conserva el presupuesto cero con coalescencia nula.

## 8. Cargar JSON y tratar fallos HTTP, abortos y reintentos

**Ruta:** `packages/dominio/cargar.ts`

**Símbolo:** `cargarJSON`

**Prueba:** tests/dominio.test.ts simula fetch para comprobar fallos y operaciones asíncronas sin depender de la API.

## 9. Encapsular carga, cancelación y reintento del catálogo

**Ruta:** `labs/vite/src/useCatalogo.ts`

**Símbolo:** `useCatalogo`

**Prueba:** El build compila el hook conectado en App. Para verificar manualmente, simular desconexión y pulsar Reintentar.

## 10. Compartir las reglas de actualización del equipo

**Ruta:** `packages/dominio/equipoReducer.ts`

**Símbolo:** `equipoReducer`

**Prueba:** tests/equipo.test.ts comprueba las transiciones y distingue implementaciones defectuosas.

## 11. Representar filtros en la URL

**Ruta:** `packages/dominio/filtros.ts`

**Símbolo:** `serializarFiltros`

**Prueba:** tests/dominio.test.ts verifica serialización y lectura. URLSearchParams codifica los caracteres de búsqueda.

## 12. Mostrar carga, error, vacío y lista, y aplicar tokens compartidos

**Ruta:** `labs/vite/src/EstadoCatalogo.tsx`

**Símbolo:** `EstadoCatalogo`

**Prueba:** tests/EstadoCatalogo.test.tsx comprueba los estados e interacciones. tests/contraste.test.ts comprueba la paleta AA. Los pasos 30 a 36 complementan este tema.

| Paso            | Evidencia del sistema visual                                                                                                                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 30. Primitivos  | [primitivos.css](../packages/estilos/primitivos.css) define los colores y las familias tipográficas.                                                                                                                          |
| 31. Semánticos  | [semanticos.css](../packages/estilos/semanticos.css) asigna roles de color y usa `.tema-formacion` para cambiar el acento a oro. Así la misma tarjeta funciona en ambos temas.                                                |
| 32. Escalas     | [escalas.css](../packages/estilos/escalas.css) concentra tamaños de texto, espacio, radios y duración de transiciones.                                                                                                        |
| 33. Base global | [base.css](../packages/estilos/base.css) aplica las variables a controles y contempla foco visible y movimiento reducido.                                                                                                     |
| 34. Contraste   | [contraste.test.ts](../tests/contraste.test.ts) pasó. El borde decorativo da 1.71:1 sobre la superficie, por eso los campos usan `--color-borde-fuerte`.                                                                      |
| 35. Next y Vite | [globals.css](../apps/web/app/globals.css) y [style.css](../labs/vite/src/style.css) consumen los tokens compartidos. Los dos builds pasan.                                                                                   |
| 36. Componentes | [TarjetaHeroe.module.css](../apps/web/components/TarjetaHeroe.module.css) usa variables. Compara [la formación de este proyecto](capturas/formacion-nexo.png) con [la referencia docente](capturas/formacion-referencia.png). |

## 13. Automatizar lint, formatos, tipos, pruebas y build

**Ruta:** `package.json`

**Símbolo:** `scripts`

**Prueba:** npm test pasó 120 pruebas en 9 archivos. El build raíz incluye typecheck. `npm run format:check` pasa en Windows con `endOfLine: auto`, que permite comprobar el formato sin reescribir los saltos de línea del checkout.

## 14. Detectar reducers incorrectos con pruebas de contrato

**Ruta:** `tests/equipo.contrato.ts`

**Símbolo:** `probarReducer`

**Prueba:** tests/equipo.test.ts ejecuta los casos contra el reducer real y variantes defectuosas.

## 15. Navegar del catálogo a una ruta dinámica de héroe

**Ruta:** `apps/web/components/EnlaceHeroe.tsx`

**Símbolo:** `EnlaceHeroe`

**Prueba:** El build de Next registró /catalogo y /heroes/[id]. Playwright pasó en Vercel: comprueba acceso sin sesión, recarga de rutas directas y la pantalla de héroe inexistente.

## 16. Cargar el catálogo en servidor y filtrar en cliente

**Ruta:** `apps/web/lib/catalogoServidor.ts`

**Símbolo:** `cargarCatalogoServidor`

**Prueba:** tests/servicios.test.ts verifica la petición sin caché. Next clasificó /catalogo como dinámica.

## 17. Consumir los servicios de héroes y creación de equipos

**Ruta:** `apps/web/lib/servicios.ts`

**Símbolo:** `obtenerHeroes`

**Prueba:** tests/servicios.test.ts usa fetch simulado para listado, detalle y creación.

## 18. Gestionar equipos y asignaciones por REST

**Ruta:** `apps/web/lib/operaciones.ts`

**Símbolo:** `actualizarEquipo`

**Prueba:** tests/servicios.test.ts cubre los doce métodos y respuestas sin cuerpo. El recorrido real requiere una cuenta propia.

## 19. Conectar registro, sesión y revocación con la API docente

**Ruta:** `apps/web/lib/autenticacion.ts`

**Símbolo:** `iniciarSesion`

**Prueba:** tests/servicios.test.ts verifica el contrato HTTP. El Context administra la sesión. La revocación real está pendiente.

## 20. Validar formularios con integrantes dinámicos

**Ruta:** `apps/web/lib/formulario.ts`

**Símbolo:** `equipoSchema`

**Prueba:** tests/clienteTipado.test.ts prueba entradas inválidas y válidas. El editor usa la validación antes de guardar.

## 21. Validar JSON desconocido antes de usar un equipo

**Ruta:** `apps/web/lib/respuestaEquipo.ts`

**Símbolo:** `interpretarEquipo`

**Prueba:** tests/clienteTipado.test.ts comprueba el discriminante ok y los datos malformados.

## 22. Consultar una misión y asignar equipos por GraphQL

**Ruta:** `apps/web/lib/consultas.ts`

**Símbolo:** `consultarMision`

**Prueba:** tests/graphql.test.ts verifica operaciones, variables y tratamiento de errores GraphQL.

## 23. Derivar el presupuesto y la potencia con señales

**Ruta:** `labs/signals/src/presupuesto.ts`

**Símbolo:** `crearPresupuesto`

**Prueba:** El laboratorio compila. labs/signals/src/presupuesto.test.ts comprueba la derivación sin duplicar estado.

## 24. Calcular la media con WASM y proveer alternativa en JavaScript

**Ruta:** `wasm/potencia.wat`

**Símbolo:** `media`

**Prueba:** tests/potencia.test.ts comprueba el módulo, la paridad y el fallback. Los binarios están en public.

## 25. Deduplicar peticiones del catálogo e invalidar al actualizar

**Ruta:** `apps/web/lib/cacheCatalogo.ts`

**Símbolo:** `crearCacheCatalogo`

**Prueba:** tests/clienteTipado.test.ts cubre concurrencia e invalidación. Planificador invalida cacheHeroes al pulsar Actualizar catálogo. Tres mediciones de Lighthouse 13.7.0, perfil móvil predeterminado y Chromium sin interfaz, sobre la misma URL pública `/formacion/1`:

| Ejecución | Rendimiento |    FCP |     LCP |    TBT |     CLS |
| --------- | ----------: | -----: | ------: | -----: | ------: |
| 1         |      88/100 | 965 ms | 2664 ms | 315 ms | 0,00001 |
| 2         |      95/100 | 996 ms | 2585 ms | 168 ms | 0,00001 |
| 3         |      94/100 | 915 ms | 2509 ms | 213 ms | 0,00001 |

Estas tres corridas son una línea base del despliegue existente. La reducción de peticiones concurrentes se verificó con el cargador simulado, que se invoca una sola vez para dos lecturas y vuelve a invocarse al invalidar.

## 26. Validar IDs y registrar la revisión de código asistido

**Ruta:** `packages/dominio/normalizarIds.ts`

**Símbolo:** `normalizarIds`

**Prueba:** tests/dominio.test.ts comprueba valores incorrectos y duplicados. La prueba de navegador local confirmó que Formación rechaza `[1,1]` e importa `[1,2]` con dos héroes seleccionados. Ver [ia.md](ia.md).

## 27. Automatizar la verificación de los tres proyectos

**Ruta:** `.github/workflows/ci.yml`

**Símbolo:** `verificar`

**Prueba:** El workflow ejecuta instalación limpia, lint, tipos, pruebas y build. Las ejecuciones remotas siguen pendientes.

## 28. Comprobar rutas publicadas y disponibilidad de la API

**Ruta:** `scripts/comprobarPublicacion.ts`

**Símbolo:** `comprobarPublicacion`

**Prueba:** tests/comprobarPublicacion.test.ts simula HTTP. `npm run verificar` pasó contra el sitio y la API reales. El recorrido público de Playwright pasó y los casos autenticados esperan una cuenta de prueba. Ver [despliegue.md](despliegue.md).

## 29. Comprobar que cada uno de los 29 temas tenga evidencia local

**Ruta:** `packages/dominio/revisarEntrega.ts`

**Símbolo:** `revisarEntrega`

**Prueba:** npm run evidencias revisa cobertura y existencia de rutas. La publicación y revisión externa se registran por separado.
