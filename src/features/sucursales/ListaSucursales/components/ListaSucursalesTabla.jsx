import { Checkbox, Stack, Table, Text } from "@mantine/core";

import EnlaceFila from "@components/EnlaceFila";
import FilaClickable from "@components/FilaClickable";
import RowActionsMenu from "@components/RowActionsMenu";

import { EMPTY } from "@domain/format";
import { timeFromNow, toLocalDate } from "@utils/dates";
import { useSucursalRowActions } from "../hooks/useSucursalRowActions";

const COLUMNS = ["Nombre", "Dirección", "Provincia", "Teléfono", "Fecha de registro"];

const ListaSucursalesTabla = ({
  items = [],
  selectedIds = new Set(),
  onToggle = () => {},
  onToggleAll = () => {},
  onRefresh,
}) => {
  const { getActions } = useSucursalRowActions(onRefresh);

  const allSelected = items.length > 0 && items.every((i) => selectedIds.has(i.id));
  const indeterminate = !allSelected && items.some((i) => selectedIds.has(i.id));

  return (
    <Table.ScrollContainer minWidth={860}>
    <Table stickyHeader highlightOnHover verticalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={40}>
            <Checkbox
              aria-label="Seleccionar todas las sucursales"
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onToggleAll}
            />
          </Table.Th>
          {COLUMNS.map((column) => (
            <Table.Th key={column}>{column}</Table.Th>
          ))}
          <Table.Th w={100}>Acciones</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {items.map((item) => {
          const nombre = item.nombre || "Sin nombre";
          const puntoEntrega = item.puntoEntrega || {};
          const localidadObj = puntoEntrega.localidad || {};
          const direccion =
            puntoEntrega.nombreCalle || puntoEntrega.numeroCalle
              ? `${puntoEntrega.nombreCalle || ""} ${
                  puntoEntrega.numeroCalle || ""
                }`.trim()
              : "Sin dirección";
          const localidad = localidadObj.nombre || "";
          const provincia = localidadObj.provincia?.nombre || "Sin provincia";
          const telefono = item.prefijo
            ? `${item.prefijo} ${item.telefono || ""}`.trim()
            : item.telefono || "Sin teléfono";
          const fechaRegistro =
            item.fechaCreacion || item.createdAt || item.fecha;

          return (
            <FilaClickable
              key={item.id}
              bg={selectedIds.has(item.id) ? "var(--mantine-color-blue-light)" : undefined}
              href={`~/sucursales/${item.id}`}
            >
              <Table.Td data-sin-navegacion>
                <Checkbox
                  aria-label={`Seleccionar sucursal ${nombre}`}
                  checked={selectedIds.has(item.id)}
                  onChange={() => onToggle(item.id)}
                />
              </Table.Td>

              <Table.Td>
                <Text size="sm" fw={600}>
                  <EnlaceFila
                    href={`~/sucursales/${item.id}`}
                    label={`Ver detalle de la sucursal ${nombre}`}
                  >
                    {nombre}
                  </EnlaceFila>
                </Text>
              </Table.Td>

              <Table.Td>
                <Stack gap={0}>
                  <Text size="sm">{direccion}</Text>
                  {localidad && (
                    <Text size="xs" c="dimmed">
                      {localidad}
                    </Text>
                  )}
                </Stack>
              </Table.Td>

              <Table.Td>
                <Text size="sm">{provincia}</Text>
              </Table.Td>

              <Table.Td>
                <Text size="sm">{telefono}</Text>
              </Table.Td>

              <Table.Td>
                {fechaRegistro ? (
                  <Stack gap="0">
                    <Text size="sm">{toLocalDate(fechaRegistro)}</Text>
                    <Text size="xs" fw="bold">
                      {timeFromNow(fechaRegistro)}
                    </Text>
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">
                    {EMPTY}
                  </Text>
                )}
              </Table.Td>

              <Table.Td data-sin-navegacion>
                <RowActionsMenu actions={getActions(item)} ariaLabel={`Acciones de ${nombre}`} />
              </Table.Td>
            </FilaClickable>
          );
        })}
      </Table.Tbody>
    </Table>
    </Table.ScrollContainer>
  );
};

export default ListaSucursalesTabla;

