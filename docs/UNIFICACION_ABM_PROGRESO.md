# Unificación de listados y detalles: registro de avance

Objetivo: que listado y detalle de **mantenimientos, usuarios, vehículos, marcas y modelos** se vean como los de
**viajes y envíos** (referencia), en web de escritorio y web mobile (no la app mobile).

Sin tareas SHG-FE ni issues (pedido del owner): este archivo es el único registro. Al retomar, leerlo y seguir por
"Estado".

## Flujo acordado
1. Propuesta en un artefacto, armado por un worker liviano; el revisor itera hasta 95/100.
2. **Parar y mostrar el resultado al owner. No implementar sin su visto bueno.**
3. Implementar con worker liviano (haiku o sonnet).
4. Revisión con opus, iterando hasta 95/100 en escritorio y en mobile.

## Estado
- [x] 1. Capturas de las pantallas actuales (`unificacion-abm/img/`)
- [x] 2. Propuesta (`unificacion-abm/propuesta.html`): revisión opus 93 → **99/100**. Publicada (privada):
      https://claude.ai/artifact/GFGrzawPEmtP4MA5tkHdjq
- [x] 3. Visto bueno del owner (2026-12-01, "dale": valen las recomendaciones)
- [ ] 4. Implementación en la rama `feat/unificacion-abm` (workers sonnet sin commitear; commitea el orquestador)
  - [x] Ola 0 · compartidos (API en `unificacion-abm/API_COMPARTIDOS.md`; 1477 tests OK)
  - [x] Ola 1 · usuarios, vehículos, mantenimientos y catálogo (1521 tests, lint y build OK)
  - [x] Ola 2 · Envíos y Viajes (1530 tests, lint y build OK; correr con `caffeinate -is`, el reposo cuelga la suite)
- [x] 5. Revisión opus: ronda 1 escritorio 92 / mobile 90; ronda 2 **98 / 98, aprobado**
  - Ronda 1: escritorio 92, mobile 90. Worker sonnet corrigiendo: códigos cortados en `ListCard`, contraste del verde
    mobile, filas con `nested-interactive` (identificador como enlace), headings en `DetailSections`, `IconPlus` en
    Envíos, badge de tipo a 768 px y dos menores.

Rúbrica de puntaje (propuesta e implementación): `unificacion-abm/RUBRICA.md`.

## Cómo sacar las capturas
Vite en `localhost:5173` (CORS del backend) con `VITE_TURNSTILE_ENABLED=false`, backend local en `:8080` con el seed de
dev, y `SHOTS_PASSWORD=<password del seed> node docs/unificacion-abm/shots.mjs <dir>` (1440x900 y 390x844).

## Bitácora
- 2026-12-01: arranca el trabajo desde `main` @ 03d9b87. Capturas tomadas (admin del seed). `/mantenimientos/1` no
  existe en el seed; se usa el primero de la lista (id 3). Nada commiteado todavía.
- 2026-12-01: propuesta aprobada por el revisor (99/100) y publicada. El plan de implementación por olas y archivos está
  dentro de la propuesta (ola 0 compartidos, ola 1 por feature, ola 2 Envíos/Viajes).

## Decisiones (cerradas; detalle y plan por archivo en la propuesta, secciones 4 y 5)
- D1 sí: los arreglos en compartidos cambian también Envíos y Viajes.
- D2 sí, en la ola 2. · D3 no (sin detalle de marca/modelo). · D4 no (sin borrado masivo).
- D5 sí (título mobile "Mantenimiento"). · D6 sí ("Reintentar" en los detalles).
- Fuera de este trabajo: D7 (historial de estados del vehículo) y D8 (botón "Ver vehículo" en mantenimiento).

## Observaciones de los workers (a mirar en la revisión)
- `ListCard` clickable no recibe foco por teclado (mobile; el menú "Ver detalles" lo cubre).
- `EditarMantenimiento` sigue con aviso y vuelta al listado ante errores no 404 (fuera de alcance).
- `e2e/cases/axe-dark-mode-badges.js`: la excepción `vehiculos-lista-dark`/`label` probablemente ya sobra.
- La fila clickable de `ListaViajesTabla` no ignora Enter/Espacio del checkbox o del menú (sin probar).
- Ola 2: verde `green.9` en acciones mobile quizá quede por debajo de 4,5:1 de contraste (calculado, sin medir).

## Estado final (2026-12-01)
- PR #331 mergeado en `main` (4a06d58) y desplegado a producción (shipgo-web.vercel.app).
- Pendientes menores cerrados en `fix/unificacion-pendientes`: `titleOrder={3}` en el detalle de Envíos (sin salto de
  h2 a h4), nombre de usuario en dos líneas a 360 px, y e2e de axe corridos (`axe-mvp-audit` y `axe-dark-mode-badges`,
  headless, con las excepciones vacías): 0 violaciones serias. El caso de modo oscuro fallaba desde el rediseño web
  mobile porque tomaba el primer logo del DOM (el del header mobile, oculto en escritorio): ahora toma el visible.
- Quedan sin descuento del revisor (ya pasaban antes): contraste del avatar rojo de iniciales (4,22:1) y del badge
  "Operario de carga" (4,36:1); en Envíos a 360 px los códigos con badge largo siguen cortándose.
- D7 (historial de estados del vehículo) y D8 (botón "Ver vehículo" en mantenimiento) siguen fuera.
