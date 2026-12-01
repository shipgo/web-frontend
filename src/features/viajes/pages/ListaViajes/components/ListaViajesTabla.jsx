import { Avatar, Badge, Checkbox, Group, Stack, Table, Text, Tooltip } from '@mantine/core';
import { IconAlertTriangle, IconEdit, IconMapSearch, IconRoute, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useLocation } from 'wouter';

import { timeFromNow, toLocalDate } from '@utils/dates';
import { ESTADOS_VIAJE_CON_TRACKING, estadoBadge, normalizarEstado } from '@domain/estados';
import { ListCard, ResponsiveList, RowActionsMenu } from '@components';
import { useAuthStore } from '@stores/auth.store';

import { VIAJE_ESTADOS_EDITABLES } from '../../../constants';
import { ESTADOS_ELIMINABLES, puedeCancelar } from '../../DetalleViaje/acciones';
import { useViajeAcciones } from '../../DetalleViaje/hooks/useViajeAcciones';

const showWarning = (item, fecha) =>
  ESTADOS_ELIMINABLES.includes(normalizarEstado(item.estado)) &&
  !!fecha &&
  dayjs(fecha).isBefore(dayjs());

const nombreCompleto = (persona) =>
  persona?.nombre && persona?.apellido
    ? `${persona.nombre} ${persona.apellido}`
    : persona?.nombre || 'Sin nombre';

const ChoferCell = ({ chofer, choferes = [] }) => {
  if (chofer) {
    return (
      <Group gap="0.5rem" wrap="nowrap">
        <Avatar name={nombreCompleto(chofer)} color="initials" size="sm" />
        <Text size="sm">{nombreCompleto(chofer)}</Text>
      </Group>
    );
  }

  if (choferes.length > 0) {
    return (
      <Stack gap={0}>
        <Text size="sm">{nombreCompleto(choferes[0])}</Text>
        {choferes.length > 1 && (
          <Text size="xs" c="dimmed">+{choferes.length - 1} más</Text>
        )}
      </Stack>
    );
  }

  return <Text size="sm" c="dimmed">Sin chofer asignado</Text>;
};

const recorridosCount = (item) => item.recorridos?.length ?? 0;
const enviosCount = (item) =>
  item.recorridos?.reduce((total, recorrido) => total + (recorrido.detalleRecorridos?.length ?? 0), 0) ?? 0;

/**
 * Una fila de la tabla — componente propio (no un `.map()` inline) porque
 * necesita llamar al hook `useViajeAcciones` (confirmación + llamada real de
 * "Cancelar viaje", SHG-FE-096) con el `id` de ESTE viaje; un hook no se puede
 * invocar condicionalmente ni dentro del callback de `.map()`.
 */
/**
 * Acciones de fila de un viaje (ver, editar, cancelar, mapa). Hook porque usa
 * `useViajeAcciones` (confirmación + llamada real de "Cancelar viaje", SHG-FE-096).
 */
const useViajeRowActions = (item, onCancelSuccess) => {
  const [, navigate] = useLocation();
  const user = useAuthStore((state) => state.user);
  const estado = normalizarEstado(item.estado);
  const { confirmCancelar } = useViajeAcciones(item.id, { onSuccess: onCancelSuccess });

  const actions = [
    { icon: <IconRoute size={18} />, label: 'Ver hoja de ruta', onClick: () => navigate(`/${item.id}`) },
  ];

  if (VIAJE_ESTADOS_EDITABLES.includes(estado)) {
    actions.push({
      icon: <IconEdit size={18} />,
      label: 'Editar viaje',
      onClick: () => navigate(`/${item.id}/editar`),
    });
  }

  if (ESTADOS_VIAJE_CON_TRACKING.includes(estado)) {
    // Ruta absoluta (`~`): `/mapa` no está anidado bajo `/viajes`.
    actions.push({
      icon: <IconMapSearch size={18} />,
      label: 'Ver en el mapa',
      onClick: () => navigate(`~/mapa?viaje=${item.id}`),
    });
  }

  if (puedeCancelar(user, estado)) {
    actions.push({
      icon: <IconTrash size={18} />,
      label: 'Cancelar viaje',
      color: 'red',
      dividerBefore: true,
      onClick: confirmCancelar,
    });
  }

  return { actions, navigate };
};

/** Tarjeta de un viaje para mobile. */
const ViajeCard = ({ item, selected, onToggle, onCancelSuccess }) => {
  const { actions, navigate } = useViajeRowActions(item, onCancelSuccess);
  const { label, color, textColor } = estadoBadge('viaje', item.estado);
  const fecha = item.fechaHoraInicioPlanificada;
  const cantidadRecorridos = recorridosCount(item);
  const cantidadEnvios = enviosCount(item);
  const chofer = item.chofer
    ? nombreCompleto(item.chofer)
    : item.choferes?.length > 0
      ? nombreCompleto(item.choferes[0]) + (item.choferes.length > 1 ? ` +${item.choferes.length - 1}` : '')
      : 'Sin chofer asignado';

  return (
    <ListCard
      title={`Viaje #${item.id}`}
      badge={{ label, color, textColor }}
      selected={selected}
      onToggle={onToggle}
      selectLabel={`Seleccionar viaje ${item.id}`}
      onClick={() => navigate(`/${item.id}`)}
      actions={<RowActionsMenu actions={actions} ariaLabel={`Acciones del viaje ${item.id}`} />}
      lines={[
        { label: 'Chofer', value: chofer },
        { label: 'Vehículo', value: item.vehiculo?.patente || 'Sin vehículo' },
        {
          label: 'Fecha',
          value: (
            <Group component="span" gap={6} display="inline-flex" wrap="nowrap">
              <span>{toLocalDate(fecha)}</span>
              {showWarning(item, fecha) && (
                <Tooltip withArrow label="Viaje retrasado">
                  <IconAlertTriangle size={18} color="orange" aria-label="Viaje retrasado" />
                </Tooltip>
              )}
            </Group>
          ),
        },
        `${cantidadRecorridos} recorrido${cantidadRecorridos === 1 ? '' : 's'} · ${cantidadEnvios} envío${cantidadEnvios === 1 ? '' : 's'}`,
      ]}
      footer={timeFromNow(fecha)}
    />
  );
};

const ViajeRow = ({ item, isSelected, onToggle, onCancelSuccess }) => {
  const { actions, navigate } = useViajeRowActions(item, onCancelSuccess);

  const { label: estadoLabel, color: estadoColor, textColor: estadoTextColor } = estadoBadge('viaje', item.estado);
  const fecha = item.fechaHoraInicioPlanificada;
  const cantidadRecorridos = recorridosCount(item);
  const cantidadEnvios = enviosCount(item);

  return (
    // `role="button"` en la fila para que "ver detalle" sea alcanzable con
    // teclado (Enter/Espacio, ver onKeyDown abajo) sin agregar una columna
    // extra. La fila contiene un `Checkbox` y un `RowActionsMenu`, ambos
    // focoables por su cuenta (con su propio `stopPropagation`/`tabIndex`),
    // así que esto es "interactivo anidado dentro de interactivo": un
    // lector de pantalla puede aplanar el contenido no interactivo de las
    // celdas al anunciar la fila como botón. Se acepta como fix rápido de
    // SHG-QA-002 (navegación por teclado funciona, verificado en vivo por
    // el revisor) — un rediseño con un link/botón "Ver detalles" explícito
    // por fila, sin el `role="button"` en el `<tr>`, queda para una tarea
    // SHG-FE de UX si se quiere el patrón ARIA "correcto". Ver PR #75.
    <Table.Tr
      onClick={() => navigate(`/${item.id}`)}
      onKeyDown={(event) => {
        // Sólo con el foco en la fila: Enter/Espacio en el checkbox o el menú no navegan.
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          navigate(`/${item.id}`);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Ver detalle del viaje ${item.id}`}
      style={{ cursor: 'pointer' }}
      bg={isSelected ? 'var(--mantine-color-blue-light)' : undefined}
    >
      <Table.Td onClick={(event) => event.stopPropagation()}>
        <Checkbox
          aria-label={`Seleccionar viaje ${item.id}`}
          checked={isSelected}
          onChange={() => onToggle(item.id)}
        />
      </Table.Td>

      <Table.Td>
        <Text size="sm" fw={600}>{item.id}</Text>
      </Table.Td>

      <Table.Td>
        <Group gap="xs" align="center" wrap="nowrap">
          <Stack gap="0">
            <Text size="sm">{toLocalDate(fecha)}</Text>
            <Text size="xs" fw="bold">{timeFromNow(fecha)}</Text>
          </Stack>
          {showWarning(item, fecha) && (
            <Tooltip withArrow label="Viaje retrasado">
              <IconAlertTriangle size={20} color="orange" />
            </Tooltip>
          )}
        </Group>
      </Table.Td>

      <Table.Td>
        {/* `c={estadoTextColor}`: ver `BADGE_TEXT_CONTRAST_OVERRIDE`
            en `@domain/estados` — sin esto, "En camino"/"Finalizado"
            no llegan a 4.5:1 (axe-core `color-contrast`, SHG-FE-041).
            `undefined` para el resto de los estados, sin efecto. */}
        <Badge color={estadoColor} variant="light" radius="md" c={estadoTextColor}>
          {estadoLabel}
        </Badge>
      </Table.Td>

      <Table.Td>
        <ChoferCell chofer={item.chofer} choferes={item.choferes} />
      </Table.Td>

      <Table.Td>
        <Text size="sm" fw={600}>{item.vehiculo?.patente || 'Sin vehículo'}</Text>
      </Table.Td>

      <Table.Td>
        <Text size="sm">
          {cantidadRecorridos} recorrido{cantidadRecorridos === 1 ? '' : 's'} · {cantidadEnvios} envío{cantidadEnvios === 1 ? '' : 's'}
        </Text>
      </Table.Td>

      <Table.Td onClick={(event) => event.stopPropagation()}>
        <RowActionsMenu actions={actions} ariaLabel={`Acciones del viaje ${item.id}`} />
      </Table.Td>
    </Table.Tr>
  );
};

const ListaViajesTabla = ({ items = [], selectedIds, onToggle, onToggleAll, onCancelSuccess }) => {
  const allSelected = items.length > 0 && items.every((i) => selectedIds.has(i.id));
  const indeterminate = !allSelected && items.some((i) => selectedIds.has(i.id));

  return (
    <Table.ScrollContainer minWidth={860}>
    <Table stickyHeader highlightOnHover verticalSpacing="xs" horizontalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={40}>
            <Checkbox
              aria-label="Seleccionar todos los viajes"
              checked={allSelected}
              indeterminate={indeterminate}
              onChange={onToggleAll}
            />
          </Table.Th>
          <Table.Th>ID del viaje</Table.Th>
          <Table.Th>Fecha planificada</Table.Th>
          <Table.Th>Estado</Table.Th>
          <Table.Th>Chofer</Table.Th>
          <Table.Th>Vehículo</Table.Th>
          <Table.Th>Paradas / Envíos</Table.Th>
          <Table.Th w={100}>Acciones</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {items.map((item) => (
          <ViajeRow
            key={item.id}
            item={item}
            isSelected={selectedIds.has(item.id)}
            onToggle={onToggle}
            onCancelSuccess={onCancelSuccess}
          />
        ))}
      </Table.Tbody>
    </Table>
    </Table.ScrollContainer>
  );
};

export { ViajeCard };
export default ListaViajesTabla;
