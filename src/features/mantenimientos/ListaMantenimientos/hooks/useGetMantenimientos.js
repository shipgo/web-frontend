import { useListaPaginada } from '@hooks/useListaPaginada';
import { mantenimientoApi } from '../../api/mantenimientos.api';

/**
 * Mantenimientos paginados (`GET /api/mantenimiento`, `Page<MantenimientoDTO>`;
 * filtros `nombre` y `patente` de `MantenimientoFilter` — `CONTRACTS.md §4`).
 * `initialFilters` (ej: desde `?patente=` en la URL) se aplica en la primera
 * consulta para no disparar un segundo fetch.
 */
export const useGetMantenimientos = (pageLimit, initialFilters) => {
  const { refetch: refetchMantenimientos, ...lista } = useListaPaginada({ queryKey: 'mantenimientos', api: mantenimientoApi, pageLimit, initialFilters });
  return { ...lista, refetchMantenimientos };
};
