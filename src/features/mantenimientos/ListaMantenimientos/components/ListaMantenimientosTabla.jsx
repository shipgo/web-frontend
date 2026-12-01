import { useLocation } from "wouter";
import { Badge, Checkbox, Stack, Table, Text } from "@mantine/core";

import { EnlaceFila, FilaClickable, RowActionsMenu } from "@components";
import { EMPTY } from "@domain/format";
import { timeFromNow, toLocalDateTime } from "@utils/dates";

import { etiquetaSeleccion, getActionsForRow, marcaModelo } from "./actions";
import { useDeleteMantenimiento } from "../hooks/useDeleteMantenimiento";

const ListaMantenimientosTabla = ({
  items = [],
  selectedIds,
  onToggle,
  onToggleAll,
  onRefresh,
}) => {
  const [, navigate] = useLocation();
  const { confirmDelete } = useDeleteMantenimiento(onRefresh);

  const allSelected = items.length > 0 && items.every((i) => selectedIds.has(i.id));
  const indeterminate = !allSelected && items.some((i) => selectedIds.has(i.id));

  return (
    <Table.ScrollContainer minWidth={720}>
    <Table stickyHeader highlightOnHover verticalSpacing="xs" horizontalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={40}>
            <Checkbox
              aria-label="Seleccionar todos los mantenimientos"
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onToggleAll}
            />
          </Table.Th>
          <Table.Th>Vehículo</Table.Th>
          <Table.Th>Tipo</Table.Th>
          <Table.Th>Mecánico</Table.Th>
          <Table.Th>Período</Table.Th>
          <Table.Th>Sucursal</Table.Th>
          <Table.Th w={100}>Acciones</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {items.map((item) => {
          const vehiculo = item.vehiculo;
          const patente = vehiculo?.patente ?? "-";
          const tipo = item.tipoMantenimiento?.nombre;
          const mecanico =
            `${item.nombreMecanico ?? ""} ${item.apellidoMecanico ?? ""}`.trim() || "-";
          const sucursal = item.sucursal?.nombre ?? "-";
          const fecha = item.fechaHoraMantenimiento;
          const fin = item.fechaHoraFin;

          const href = `~/mantenimientos/${item.id}`;
          const verDetalle = () => navigate(href);

          return (
            <FilaClickable
              key={item.id}
              href={href}
              bg={selectedIds.has(item.id) ? "var(--mantine-color-blue-light)" : undefined}
            >
              <Table.Td data-sin-navegacion>
                <Checkbox
                  aria-label={etiquetaSeleccion(item)}
                  checked={selectedIds.has(item.id)}
                  onChange={() => onToggle(item.id)}
                />
              </Table.Td>

              <Table.Td>
                <Stack gap={0}>
                  <Text size="sm" fw={600}>
                    <EnlaceFila
                      href={href}
                      label={`Ver detalle del mantenimiento ${item.id} de ${patente}`}
                    >
                      {patente}
                    </EnlaceFila>
                  </Text>
                  {marcaModelo(vehiculo) && (
                    <Text size="xs" fw={600}>
                      {marcaModelo(vehiculo)}
                    </Text>
                  )}
                </Stack>
              </Table.Td>

              <Table.Td>
                {tipo ? (
                  <Badge variant="light" radius="md" miw="max-content" c="var(--shg-badge-text-primary)">
                    {tipo}
                  </Badge>
                ) : (
                  <Text size="sm" c="dimmed">
                    {EMPTY}
                  </Text>
                )}
              </Table.Td>

              <Table.Td>
                <Text size="sm">{mecanico}</Text>
              </Table.Td>

              <Table.Td>
                {fecha ? (
                  <Stack gap={0}>
                    <Text size="sm">
                      {toLocalDateTime(fecha)}
                      {fin ? ` a ${toLocalDateTime(fin)}` : ""}
                    </Text>
                    <Text size="xs" fw={600}>
                      {timeFromNow(fecha)}
                    </Text>
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">
                    {EMPTY}
                  </Text>
                )}
              </Table.Td>

              <Table.Td>
                <Text size="sm">{sucursal}</Text>
              </Table.Td>

              <Table.Td data-sin-navegacion>
                <RowActionsMenu
                  actions={getActionsForRow({
                    onVerDetalles: verDetalle,
                    onEditar: () => navigate(`~/mantenimientos/${item.id}/editar`),
                    onEliminar: () => confirmDelete(item),
                  })}
                  width={160}
                  ariaLabel={`Acciones de ${patente}`}
                />
              </Table.Td>
            </FilaClickable>
          );
        })}
      </Table.Tbody>
    </Table>
    </Table.ScrollContainer>
  );
};

export default ListaMantenimientosTabla;
