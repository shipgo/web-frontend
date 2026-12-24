import { useListaPaginada } from '@hooks/useListaPaginada';
import { sucursalApi } from '../../api/sucursales.api';

/** Sucursales paginadas (`GET /api/sucursal`). */
export const useGetSucursales = (pageLimit) => {
  const { refetch: refetchSucursales, ...lista } = useListaPaginada({ queryKey: 'sucursales', api: sucursalApi, pageLimit });
  return { ...lista, refetchSucursales };
};
