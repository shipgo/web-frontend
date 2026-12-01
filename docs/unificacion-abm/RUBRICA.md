# Rúbrica de revisión (aprobado: 95/100 o más)

Pedido del owner: las pantallas de listado y detalle de mantenimientos, usuarios, vehículos, marcas y modelos "no se
parecen en nada a la de viaje y envíos"; unificar estilos, contemplando mobile web (hay cosas que no se ven bien).
La app mobile nativa queda fuera.

Referencia visual y de código: `ListaEnvios`, `ListaViajes`, `DetalleEnvio`, `DetalleViaje`. Capturas de hoy en `img/`
(`-d` = 1440 px, `-m` = 390 px).

## Fase 1: propuesta

| Criterio | Puntos |
|---|---|
| Diagnóstico: diferencias reales y concretas por pantalla, verificables en capturas y código. No omite diferencias visibles | 15 |
| Patrón único de listado y de detalle, sin ambigüedades (anatomía, componentes, espaciados, tipografías, badges, iconos, acciones, estados vacío/carga/no encontrado). Resuelve también en qué difieren Envíos y Viajes entre sí | 20 |
| Maquetas de cada pantalla (5 listados, 3 detalles), escritorio y mobile, fieles al estilo de la app y coherentes entre sí | 25 |
| Mobile 390 px: corrige los problemas visibles (títulos y subtítulos cortados, filtros, tarjetas, acciones, acordeones), objetivos táctiles de 44 px o más, sin scroll horizontal | 15 |
| Factible y fiel: no inventa campos, endpoints ni funciones; no pierde datos ni acciones que hoy existen; usa Mantine v9 y los componentes compartidos | 15 |
| Plan de implementación por archivo y decisiones abiertas para el owner, claros y cortos; el artefacto se lee bien en escritorio y celular, en claro y oscuro | 10 |

## Fase 2: implementación (se puntúa por separado escritorio y mobile; ambos 95 o más)

| Criterio | Puntos |
|---|---|
| Fidelidad a la propuesta aprobada, pantalla por pantalla | 35 |
| Consistencia con Envíos y Viajes en capturas reales | 25 |
| Sin regresiones: datos, acciones, permisos por rol, filtros, paginación, CSV, estados vacío/carga/error | 20 |
| Código: componentes compartidos sin duplicación, convenciones de `CLAUDE.md` | 10 |
| `pnpm lint`, tests y `pnpm build` en verde; tests para lo nuevo | 10 |

## Formato de salida del revisor
Puntaje por criterio y total, y una lista priorizada de hallazgos: qué está mal, dónde (`archivo:línea` o sección y
captura), qué se espera y cuántos puntos recupera. Sin evidencia no se descuenta.
