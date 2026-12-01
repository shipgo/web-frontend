import { useLocation } from 'wouter';
import { IconEdit, IconFileDescription, IconTool, IconTrash } from '@tabler/icons-react';

import { useDeleteVehiculo } from './useDeleteVehiculo';

/**
 * Acciones de fila de un vehículo, las mismas para la tabla y las tarjetas mobile.
 *
 * @param {() => void} [onRefresh] Se llama después de eliminar.
 */
export const useVehiculoRowActions = (onRefresh) => {
  const [, navigate] = useLocation();
  const { confirmDelete } = useDeleteVehiculo(onRefresh);

  const verDetalle = (vehiculo) => navigate(`~/vehiculos/${vehiculo.id}`);

  const getActions = (vehiculo) => [
    {
      icon: <IconFileDescription size={18} />,
      label: 'Ver detalles',
      onClick: () => verDetalle(vehiculo),
    },
    {
      icon: <IconEdit size={18} />,
      label: 'Editar',
      onClick: () => navigate(`~/vehiculos/${vehiculo.id}/editar`),
    },
    {
      icon: <IconTool size={18} />,
      label: 'Historial de mantenimiento',
      onClick: () => navigate(`~/mantenimientos?patente=${encodeURIComponent(vehiculo.patente)}`),
    },
    {
      icon: <IconTrash size={18} />,
      label: 'Eliminar',
      color: 'red',
      dividerBefore: true,
      onClick: () => confirmDelete(vehiculo),
    },
  ];

  return { getActions, verDetalle };
};
