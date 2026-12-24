import { useListaPaginada } from '@hooks/useListaPaginada';
import { vehiculoApi } from '../../api/vehiculos.api';

/** Vehículos paginados (`GET /api/vehiculo`). */
export const useGetVehiculos = (pageLimit) => {
  const { refetch: refetchVehiculos, ...lista } = useListaPaginada({ queryKey: 'vehiculos', api: vehiculoApi, pageLimit });
  return { ...lista, refetchVehiculos };
};
