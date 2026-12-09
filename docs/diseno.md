# Diseño y sustentación

## Flujo y esquema de pantallas

```text
Campaña                           Formación
┌──────────────────────────┐     ┌──────────────────────────┐
│ Inicio · Catálogo ·      │     │ Misión · Briefing        │
│ Equipos · Sesión         │     ├────────────┬─────────────┤
├──────────────────────────┤     │ Filtros    │ Equipo      │
│ Misiones disponibles     │     │ Héroes     │ Presupuesto │
│ Abrir ficha de misión   ─┼────►│ Reclutar   │ Guardar     │
└──────────────────────────┘     └────────────┴─────────────┘
```

Los héroes tienen ID, rol, coste y estadísticas. Una misión aporta presupuesto, potencia mínima y roles requeridos. Un equipo guarda IDs de héroes y una asignación relaciona equipo con misión. El contrato se documenta en `packages/dominio/tipos.ts` y se comprueba al recibir JSON.

## Decisiones

- Next renderiza la campaña y el catálogo en el servidor. Los filtros, la selección y los formularios requieren interacción y viven en componentes cliente.
- El contexto guarda IDs. Los objetos de héroe proceden del catálogo, y los equipos guardados y los permisos proceden de la API docente.
- Vite conserva el laboratorio inicial y signals aísla el cálculo reactivo. La lógica de dominio y la identidad visual se comparten entre el laboratorio inicial y Next.
- Los colores base se definen como primitivos. Los nombres semánticos asignan significado al color y permiten cambiar de lima a dorado dentro de formación.

## Criterios de aceptación

| Flujo     | Resultado observable                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Explorar  | Filtrar por nombre y rol, abrir una ficha y recargar su URL directa.                                            |
| Formar    | Admitir hasta cuatro héroes distintos y mostrar coste, potencia y roles antes de guardar.                       |
| Operar    | Con sesión, crear un equipo válido, recuperarlo tras recargar, editarlo y eliminarlo tras retirar asignaciones. |
| Coordinar | Una cuenta operadora recibe 403 al intentar publicar. Una cuenta habilitada por la docente puede hacerlo.       |
| Publicar  | Sitio HTTPS accesible, API disponible y repositorio con README y matriz de evidencias.                          |

## Guion de cinco minutos

1. Minuto 1. Abrir la campaña y el catálogo, aplicar filtros y recargar una ficha.
2. Minuto 2. Mostrar los requisitos y reclutar hasta formar un equipo válido.
3. Minuto 3. Guardar, recuperar y editar el equipo con una cuenta de prueba.
4. Minuto 4. Mostrar la autorización, el cálculo WASM y su alternativa en JavaScript.
5. Minuto 5. Mostrar CI, despliegue y una evidencia con su prueba. Registrar después las observaciones del ensayo.
