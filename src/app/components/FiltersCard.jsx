import { Card, LoadingOverlay } from '@mantine/core';

import FilterSheet from './FilterSheet';

/**
 * Tarjeta de filtros de un listado, igual en escritorio y mobile: `<search>` con
 * `FilterSheet` adentro. Reemplaza al `Card component="search"` armado a mano en
 * cada pantalla (y al `isMobile ? <div role="search"> : <Card>`).
 *
 * @example
 * <FiltersCard search={campoPrincipal} activeCount={n} resultsCount={data.total} onClear={limpiar}>
 *   {otrosCampos}
 * </FiltersCard>
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.search Campo principal (con lupa).
 * @param {import('react').ReactNode} [props.children] Resto de los campos; sin ellos no hay botón "Filtros".
 * @param {import('react').ReactNode} [props.quickFilters] Chips (`QuickFilterChip`).
 * @param {number} [props.activeCount] Filtros activos, para "Filtros (N)".
 * @param {number} [props.resultsCount] N de "Ver N resultados".
 * @param {() => void} [props.onClear] "Limpiar" de la hoja mobile.
 * @param {string} [props.title] Título de la hoja.
 * @param {boolean} [props.loading] Velo de carga sobre la tarjeta (ej. catálogos de los selectores).
 */
const FiltersCard = ({ loading = false, children, ...filterSheetProps }) => (
  <Card component="search" pos="relative">
    <LoadingOverlay visible={loading} overlayProps={{ radius: 'md', blur: 2 }} />
    <FilterSheet {...filterSheetProps}>{children}</FilterSheet>
  </Card>
);

export default FiltersCard;
