import { Badge } from '@mantine/core';
import { IconTool } from '@tabler/icons-react';

import { ListCard, ResponsiveList, RowActionsMenu } from '@components';
import { estadoBadge } from '@domain/estados';
import { mantenimientoEtiqueta } from '@features/vehiculos/utils/mantenimiento';
import { useVehiculoRowActions } from '../hooks/useVehiculoRowActions';

/**
 * Lista responsive de vehículos: tarjetas en mobile, la tabla (children) en escritorio.
 */
const ListaVehiculosCards = ({ items = [], selectedIds, onToggle, onRefresh, children, ...screenProps }) => {
  const { getActions, verDetalle } = useVehiculoRowActions(onRefresh);

  return (
    <ResponsiveList
      items={items}
      selectedIds={selectedIds}
      onToggle={onToggle}
      getActions={(vehiculo) => (
        <RowActionsMenu
          actions={getActions(vehiculo)}
          ariaLabel={`Acciones de ${vehiculo.patente || 'vehículo'}`}
        />
      )}
      renderCard={(vehiculo, { selected, onToggle: toggle, actions }) => {
        const patente = vehiculo.patente || 'Sin patente';
        const marca = vehiculo.modelo?.marca?.nombre || 'Sin marca';
        const modelo = vehiculo.modelo?.nombre || 'Sin modelo';
        const badge = vehiculo.estado
          ? estadoBadge('vehiculo', vehiculo.estado)
          : { label: 'Sin estado', color: 'gray' };
        return (
          <ListCard
            title={patente}
            mono
            badge={badge}
            lines={[
              `${marca} ${modelo}`,
              { label: 'Tipo', value: vehiculo.tipoVehiculo?.nombre || vehiculo.tipo || 'Sin tipo' },
              { label: 'Sucursal', value: vehiculo.sucursal?.nombre || 'Sin sucursal' },
              { label: 'Año de compra', value: vehiculo.anioCompra || 'Sin dato' },
              vehiculo.mantenimiento && (
                <Badge
                  color="orange"
                  variant="light"
                  radius="md"
                  leftSection={<IconTool size={12} />}
                  h="auto"
                  py={2}
                  styles={{ label: { whiteSpace: 'normal' } }}
                  style={{ textTransform: 'none' }}
                >
                  {mantenimientoEtiqueta(vehiculo.mantenimiento)}
                </Badge>
              ),
            ].filter(Boolean)}
            selected={selected}
            onToggle={toggle}
            selectLabel={`Seleccionar vehículo ${patente}`}
            actions={actions}
            onClick={() => verDetalle(vehiculo)}
          />
        );
      }}
      {...screenProps}
    >
      {children}
    </ResponsiveList>
  );
};

export default ListaVehiculosCards;
