import { useListaPaginada } from '@hooks/useListaPaginada';
import { marcaApi } from '../../api/catalogoVehiculos.api';

/** Marcas paginadas (`GET /api/marca`, `NombreFilter { nombre, sort }` — `ENDPOINTS.md` §11). */
export const useGetMarcas = (pageLimit) => {
  const { refetch: refetchMarcas, ...lista } = useListaPaginada({ queryKey: 'marcas', api: marcaApi, pageLimit });
  return { ...lista, refetchMarcas };
};
