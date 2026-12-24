import { useLocation } from 'wouter';
import { Avatar, Badge, Checkbox, Group, Stack, Table, Text } from '@mantine/core';
import { timeFromNow, toLocalDate } from '@utils/dates';
import { EnlaceFila, FilaClickable, RowActionsMenu } from '@components';
import { estadoBadge } from '@domain/estados';
import { formatDestinoEnvio } from '@features/envios/utils';
import { TIPO_ENTREGA } from '@features/envios/constants';

import { useDeleteEnvio } from '../hooks/useDeleteEnvio';
import { getActionsForRow, getFechaAlta } from './envioRowHelpers';

const ListaEnviosTabla = ({ items = [], selectedIds, onToggle, onToggleAll, onRefresh }) => {
  const [, navigate] = useLocation();
  const { confirmDelete } = useDeleteEnvio(onRefresh);

  const allSelected = items.length > 0 && items.every((i) => selectedIds.has(i.id));
  const indeterminate = !allSelected && items.some((i) => selectedIds.has(i.id));

  return (
    <Table.ScrollContainer minWidth={720}>
    <Table stickyHeader highlightOnHover verticalSpacing="xs" horizontalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={40}>
            <Checkbox
              aria-label="Seleccionar todos los envíos"
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onToggleAll}
            />
          </Table.Th>
          <Table.Th>Código</Table.Th>
          <Table.Th>Destinatario</Table.Th>
          <Table.Th>Destino</Table.Th>
          <Table.Th>Fecha de creación</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th w={100}>Acciones</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {items.map((envio) => {
          const { id, codigoSeguimiento, nombre, apellido, estado } = envio;
          const destino = envio.destino ?? {};
          const localidad = destino.localidad ?? {};
          const provincia = localidad.provincia ?? {};
          const direccion = [destino.nombreCalle, destino.numeroCalle].filter(Boolean).join(' ');
          // FE-09: un retiro en sucursal no trae `destino`; se muestra la sucursal.
          const esRetiro = envio.tipoEntrega === TIPO_ENTREGA.SUCURSAL;
          const localidadRetiro = envio.sucursalEntrega?.puntoEntrega?.localidad ?? {};
          const provinciaRetiro = localidadRetiro.provincia ?? {};
          const fechaAlta = getFechaAlta(envio);
          const estadoInfo = estadoBadge('envio', estado);

          const href = `~/envios/${id}`;
          const verDetalle = () => navigate(href);

          return (
            <FilaClickable
              key={id}
              href={href}
              bg={selectedIds.has(id) ? 'var(--mantine-color-blue-light)' : undefined}
            >
              <Table.Td data-sin-navegacion>
                <Checkbox
                  aria-label={`Seleccionar envío ${codigoSeguimiento}`}
                  checked={selectedIds.has(id)}
                  onChange={() => onToggle(id)}
                />
              </Table.Td>

              <Table.Td>
                <Text size="sm" fw={600} ff="monospace">
                  <EnlaceFila href={href} label={`Ver detalle del envío ${codigoSeguimiento || id}`}>
                    {codigoSeguimiento || id}
                  </EnlaceFila>
                </Text>
              </Table.Td>

              <Table.Td>
                <Group gap="0.5rem">
                  <Avatar radius="xl" size="sm" />
                  <Text size="sm">{`${nombre ?? ''} ${apellido ?? ''}`.trim() || '-'}</Text>
                </Group>
              </Table.Td>

              <Table.Td>
                {esRetiro ? (
                  <Stack gap={0}>
                    <Text size="sm">{formatDestinoEnvio(envio)}</Text>
                    {/* Igual que una entrega a domicilio: "localidad, provincia". */}
                    <Text size="xs" fw={600}>
                      {[localidadRetiro.nombre, provinciaRetiro.nombre].filter(Boolean).join(', ') || '-'}
                    </Text>
                  </Stack>
                ) : (
                  <Stack gap={0}>
                    <Text size="sm">{direccion || '-'}</Text>
                    <Text size="xs" fw={600}>
                      {[localidad.nombre, provincia.nombre].filter(Boolean).join(', ') || '-'}
                    </Text>
                  </Stack>
                )}
              </Table.Td>

              <Table.Td>
                {fechaAlta ? (
                  <Stack gap="0">
                    <Text size="sm">{toLocalDate(fechaAlta)}</Text>
                    <Text size="xs" fw="bold">{timeFromNow(fechaAlta)}</Text>
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">-</Text>
                )}
              </Table.Td>

              <Table.Td>
                {/* `c={estadoInfo.textColor}`: ver `BADGE_TEXT_CONTRAST_OVERRIDE`
                    en `@domain/estados` — sin esto, "En camino"/"Entregado" no
                    llegan a 4.5:1 (axe-core `color-contrast`, SHG-FE-041).
                    `undefined` para el resto de los estados, sin efecto. */}
                <Badge color={estadoInfo.color} variant="light" radius="md" c={estadoInfo.textColor}>
                  {estadoInfo.label}
                </Badge>
              </Table.Td>

              <Table.Td data-sin-navegacion>
                <RowActionsMenu
                  actions={getActionsForRow(envio, {
                    onVerDetalles: verDetalle,
                    onImprimirEtiqueta: () => navigate(`~/envios/${id}/etiqueta`),
                    onEditar: () => navigate(`~/envios/editar/${id}`),
                    onEliminar: () => confirmDelete(envio),
                    // Ruta absoluta (`~`): `/mapa` no está anidado bajo
                    // `/envios` — misma navegación que "Monitorear" en
                    // `ListaViajesTabla` (SHG-FE-096); el mapa lee `?viaje=`
                    // y preselecciona/centra ese viaje
                    // (`useSeleccionarViajeDeQueryParam`).
                    onLocalizar: (viajeId) => navigate(`~/mapa?viaje=${viajeId}`),
                  })}
                  width={160}
                  ariaLabel={`Acciones de ${codigoSeguimiento}`}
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

export default ListaEnviosTabla;
