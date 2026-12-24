import { useListaPaginada } from '@hooks/useListaPaginada';
import { modeloApi } from '../../api/catalogoVehiculos.api';

/**
 * Modelos paginados (`GET /api/modelo`, `ModeloFilter { nombre, marca, marcaId,
 * anio, anioInicio, anioFin, sort }` — `ENDPOINTS.md` §12). `marcaId` es exact
 * match (`SHG-BE-007`).
 */
export const useGetModelos = (pageLimit) => {
  const { refetch: refetchModelos, ...lista } = useListaPaginada({ queryKey: 'modelos', api: modeloApi, pageLimit });
  return { ...lista, refetchModelos };
};
