# Compartidos de la ola 0: API (se importan de `@components`; cada uno tiene JSDoc)

- **FiltersCard** `{search, children?, quickFilters?, activeCount?, resultsCount?, onClear?, title?, loading?}`.
  Es el `Card component="search"` con `FilterSheet`, igual en los dos anchos: no envolver en otra Card ni bifurcar por
  `isMobile`. `loading` es el velo de catálogos (vehículos).
  `<FiltersCard search={campo} quickFilters={chips} activeCount={n} resultsCount={data.total} onClear={limpiar}>{otros}</FiltersCard>`
- **QuickFilterChip**: props de `Chip`; light, 44 px en mobile.
- **ListContainer** `{children}`: Card en escritorio, Box en mobile.
  `<ListContainer><ResponsiveList ...>{tabla}</ResponsiveList></ListContainer>`
- **ListFooter** `{total, page, pageSize = 10, onPageChange, onRefresh?, isLoading?}`: reemplaza el bloque
  `isMobile ? ResultsCounter : Flex`. `onRefresh` sólo se ve en mobile: pasarlo siempre.
- **DetailSummaryCard** `{title, badge?, subtitle?, avatar?: {src, initials, alt}, items?: [{label, value, wide?}], children?}`.
  `badge`: objeto o array `{label, color?, textColor?}`. `wide` ocupa la fila entera sólo en mobile. Sin acciones (van
  en el encabezado).
- **DetailSections** `{sections: [{value, title, subtitle?, icon?, items?: [{icon, label, value}], children?}], defaultValue?, titleOrder?}`. `titleOrder` (default 4) es el nivel de heading del título en escritorio; usar 3 si no hay tarjeta resumen (Envíos).
  Secciones e items falsy se omiten. Escritorio: tarjetas en 3 columnas; mobile: acordeón con la primera abierta (nombre
  accesible = `title`). Íconos: 24 en la sección, 16 en el item.
- **InfoItem** `{label, value?, icon?}`: "—" con `null`, `undefined` o `''`; el 0 se muestra.

## Cambios en compartidos existentes
- **ListCard**: prop `selectDisabled` (checkbox visible y deshabilitado; en usuarios usar
  `selected={selected} selectDisabled={!selectable}`). `title` es un `div`: con avatar y dos líneas, `miw={0}` en el
  Stack y `truncate` en los textos. `badge` acepta array (con `badgeBelow`). `lines` son `div` (admiten un Badge).
- Badges sin color (tipo de mantenimiento): `badge={{ label }}` en tarjeta y resumen; en tablas
  `<Badge variant="light" radius="md" c="var(--shg-badge-text-primary)">`.
- **PageBreadcrumbsHeader**: prop `tituloMobile`.
- **FilterSheet**: sin campos secundarios no hay botón "Filtros"; `quickFilters={[]}` no dibuja la fila.
- **ResultsCounter** mobile: paginado de 44 px en su fila; contador y Actualizar debajo.
- Tema y CSS: `Accordion variant="separated"` con fondo y borde; campos `size="md"` de 44 px bajo 768 px.

## Para las pantallas
- Barra fija de detalle: `<StickyActionBar fixed ... />` y `<PageContainer pb={hayBarra ? STICKY_ACTION_BAR_HEIGHT + 16 : undefined}>`.
- "Limpiar filtros": como `ListaEnvios` (`clearFilters` de `useParams` y `key` para remontar los filtros).
