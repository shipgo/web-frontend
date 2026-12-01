import { useQuery } from '@tanstack/react-query';

import { vehiculoApi } from '@api';

/** Trae el vehículo del detalle (`vehiculoApi.getById`). */
export const useVehiculoDetalle = (id) =>
  useQuery({
    queryKey: ['vehiculos', 'detalle', id],
    queryFn: () => vehiculoApi.getById(id),
    enabled: !!id,
    // Sin caché al salir: al volver de editar no se ve el dato anterior.
    gcTime: 0,
  });
