import { mapValues } from 'es-toolkit';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { useParams } from '@hooks/useParams';

const EMPTY_RESULTS = [];

/**
 * Listado paginado, filtrado en el servidor (`GET` con `page`, `size` y filtros
 * que devuelve un `Page<DTO>` de Spring).
 *
 * Los filtros llegan de las pantallas como `{ [param]: { label, values } }` y se
 * aplanan a los nombres exactos del filtro del backend.
 *
 * @param {Object} props
 * @param {string} props.queryKey Prefijo de la clave de la consulta (ej. `'marcas'`).
 * @param {{get: (params: Object) => Promise<any>}} props.api
 * @param {number} [props.pageLimit] Cantidad de elementos por página.
 * @param {Object} [props.initialFilters] Filtros de la primera consulta, ya en el
 *   formato `{ [param]: { label, values } }`.
 */
export const useListaPaginada = ({ queryKey, api, pageLimit = 10, initialFilters = {} }) => {
  const paramsOptions = useParams({ page: 1, filters: initialFilters });

  const filterParams = mapValues(paramsOptions.params.filters, (filter) => filter.values);

  const normalizedParams = {
    page: (paramsOptions.params.page || 1) - 1, // 1-indexed (UI) -> 0-indexed (backend)
    size: pageLimit,
    ...filterParams,
  };

  /**
   * Trae hasta `limit` filas con los filtros actuales (para exportar a CSV).
   * @param {number} limit
   * @returns {Promise<{ rows: any[], total: number }>}
   */
  const fetchExportRows = async (limit) => {
    const response = await api.get({ ...filterParams, page: 0, size: limit });
    return {
      rows: response?.content ?? EMPTY_RESULTS,
      total: response?.totalElements ?? 0,
    };
  };

  const {
    isError,
    data: backendData,
    isFetching: isLoading,
    refetch,
  } = useQuery({
    // Mantiene la página anterior mientras llega la nueva (no vacía la lista ni el contador).
    placeholderData: keepPreviousData,
    queryFn: async () => api.get(normalizedParams),
    queryKey: [queryKey, JSON.stringify(normalizedParams)],
  });

  const data = {
    total: backendData?.totalElements || 0,
    results: backendData?.content || EMPTY_RESULTS,
    totalPages: backendData?.totalPages || 0,
  };

  return {
    data,
    isError,
    isLoading,
    refetch,
    fetchExportRows,
    ...paramsOptions,
  };
};
