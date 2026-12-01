import { Badge, Checkbox, Stack, Table, Text } from '@mantine/core';
import { IconTool } from '@tabler/icons-react';

import { RowActionsMenu } from '@components';
import { estadoBadge } from '@domain/estados';
import { mantenimientoEtiqueta } from '@features/vehiculos/utils/mantenimiento';
import { useVehiculoRowActions } from '../hooks/useVehiculoRowActions';

const ListaVehiculosTabla = ({
  items = [],
  selectedIds = new Set(),
  onToggle = () => {},
  onToggleAll = () => {},
  onRefresh,
}) => {
  const { getActions, verDetalle } = useVehiculoRowActions(onRefresh);

  const allSelected = items.length > 0 && items.every((i) => selectedIds.has(i.id));
  const indeterminate = !allSelected && items.some((i) => selectedIds.has(i.id));

  return (
    <Table.ScrollContainer minWidth={860}>
    <Table stickyHeader highlightOnHover verticalSpacing="xs" horizontalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={40}>
            <Checkbox
              aria-label="Seleccionar todos los vehículos"
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onToggleAll}
            />
          </Table.Th>
          <Table.Th>Patente</Table.Th>
          <Table.Th>Marca/Modelo</Table.Th>
          <Table.Th>Tipo</Table.Th>
          <Table.Th>Sucursal</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th>Año de compra</Table.Th>
          <Table.Th w={100}>Acciones</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {items.map((item) => {
          const patente = item.patente || "Sin patente";
          const marca = item.modelo?.marca?.nombre || "Sin marca";
          const modelo = item.modelo?.nombre || "Sin modelo";
          const tipoVehiculo =
            item.tipoVehiculo?.nombre || item.tipo || "Sin tipo";
          const sucursal = item.sucursal?.nombre || "Sin sucursal";
          const { label: estadoLabel, color: estadoColor, textColor: estadoTextColor } = item.estado
            ? estadoBadge('vehiculo', item.estado)
            : { label: 'Sin estado', color: 'gray' };
          const anioCompra = item.anioCompra;

          return (
            <Table.Tr
              key={item.id}
              bg={selectedIds.has(item.id) ? "var(--mantine-color-blue-light)" : undefined}
              onClick={() => verDetalle(item)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  verDetalle(item);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Ver detalle del vehículo ${patente}`}
              style={{ cursor: "pointer" }}
            >
              <Table.Td onClick={(event) => event.stopPropagation()}>
                <Checkbox
                  aria-label={`Seleccionar vehículo ${patente}`}
                  checked={selectedIds.has(item.id)}
                  onChange={() => onToggle(item.id)}
                />
              </Table.Td>

              <Table.Td>
                <Text size="sm" fw={600}>
                  {patente}
                </Text>
              </Table.Td>

              <Table.Td>
                <Stack gap={0}>
                  <Text size="sm">{marca}</Text>
                  <Text size="xs" fw={600}>
                    {modelo}
                  </Text>
                </Stack>
              </Table.Td>

              <Table.Td>
                <Text size="sm">{tipoVehiculo}</Text>
              </Table.Td>

              <Table.Td>
                <Text size="sm">{sucursal}</Text>
              </Table.Td>

              <Table.Td>
                <Stack gap={4} align="flex-start">
                  <Badge color={estadoColor} variant="light" radius="md" c={estadoTextColor}>
                    {estadoLabel}
                  </Badge>
                  {item.mantenimiento && (
                    <Badge
                      color="orange"
                      variant="light"
                      radius="md"
                      leftSection={<IconTool size={12} />}
                      h="auto"
                      py={2}
                      styles={{
                        label: { whiteSpace: "normal" },
                      }}
                      style={{ textTransform: "none" }}
                    >
                      {mantenimientoEtiqueta(item.mantenimiento)}
                    </Badge>
                  )}
                </Stack>
              </Table.Td>

              <Table.Td>
                {anioCompra ? (
                  <Text size="sm">{anioCompra}</Text>
                ) : (
                  <Text size="sm" c="dimmed">
                    Sin dato
                  </Text>
                )}
              </Table.Td>

              <Table.Td onClick={(event) => event.stopPropagation()}>
                <RowActionsMenu
                  actions={getActions(item)}
                  ariaLabel={`Acciones de ${item.patente || 'vehículo'}`}
                />
              </Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
    </Table.ScrollContainer>
  );
};

export default ListaVehiculosTabla;
