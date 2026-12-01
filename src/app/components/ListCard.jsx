import { Box, Checkbox, Group, Paper, Stack, Text } from '@mantine/core';

import StatusBadges from './StatusBadges';
import { toBadgeList } from './badges';

// Área táctil de 44 px alrededor del checkbox (24 px). Los márgenes negativos
// compensan el aire extra para que la tarjeta no cambie de alto ni de sangría.
const CHECK_AREA = {
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
};

/**
 * Tarjeta de fila para listados en mobile (borde, radio md, padding md, gap xs).
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.title Título; con `mono` va en monoespaciado (códigos).
 *   Es un `div`: admite un nodo (ej. avatar + nombre + segunda línea).
 * @param {boolean} [props.mono] Título monoespaciado.
 * @param {{label: string, color?: string, textColor?: string}
 *   | Array<{label: string, color?: string, textColor?: string}>} [props.badge] Estado (ver `estadoBadge`)
 *   o varios (roles). Sin `color` usa el primario.
 * @param {boolean} [props.badgeBelow] Muestra el badge debajo del título en vez de a su derecha (títulos largos, ej. nombres).
 * @param {Array<import('react').ReactNode | {label?: string, value: import('react').ReactNode}>} [props.lines]
 *   Líneas secundarias; `{label, value}` renderiza "label: value".
 * @param {import('react').ReactNode} [props.footer] Pie (ej. fecha relativa).
 * @param {import('react').ReactNode} [props.actions] Menú de acciones (`RowActionsMenu`).
 * @param {boolean} [props.selected] Si no es `undefined` se muestra el checkbox de selección.
 * @param {boolean} [props.selectDisabled] Checkbox visible pero deshabilitado (fila no seleccionable).
 * @param {() => void} [props.onToggle] Handler del checkbox.
 * @param {string} [props.selectLabel] aria-label del checkbox.
 * @param {() => void} [props.onClick] Click en la tarjeta (navegar al detalle).
 */
const ListCard = ({
  title,
  mono = false,
  badge,
  badgeBelow = false,
  lines = [],
  footer,
  actions,
  selected,
  selectDisabled = false,
  onToggle,
  selectLabel = 'Seleccionar',
  onClick,
}) => {
  const badges = toBadgeList(badge);
  const checked = !selectDisabled && Boolean(selected);

  return (
    <Paper
      withBorder
      radius="md"
      p="md"
      data-testid="list-card"
      bg={checked ? 'var(--mantine-color-blue-light)' : undefined}
      style={onClick ? { cursor: 'pointer' } : undefined}
      onClick={onClick}
    >
      <Stack gap="xs">
        <Group gap="xs" wrap="nowrap" align="center">
          {(selected !== undefined || selectDisabled) && (
            // `label`: tocar cualquier punto del área marca el checkbox, y nunca abre la tarjeta.
            <Box
              component="label"
              w={44}
              h={44}
              my={-10}
              ml={-10}
              mr={-10}
              style={CHECK_AREA}
              onClick={(e) => e.stopPropagation()}
            >
              <Checkbox
                size="md"
                aria-label={selectLabel}
                checked={checked}
                disabled={selectDisabled}
                onChange={() => onToggle?.()}
              />
            </Box>
          )}
          <Text component="div" fw={600} ff={mono ? 'monospace' : undefined} truncate flex={1} miw={0}>
            {title}
          </Text>
          {!badgeBelow && <StatusBadges badges={badges} />}
          {actions && <div onClick={(e) => e.stopPropagation()}>{actions}</div>}
        </Group>

        {badgeBelow && badges.length > 0 && (
          <Group gap="xs">
            <StatusBadges badges={badges} />
          </Group>
        )}

        {lines.map((line, i) =>
          line && typeof line === 'object' && 'value' in line ? (
            <Text key={i} component="div" size="sm">
              {line.label && <Text span c="dimmed">{line.label}: </Text>}
              {line.value}
            </Text>
          ) : (
            <Text key={i} component="div" size="sm">{line}</Text>
          ),
        )}

        {footer && <Text size="xs" c="dimmed">{footer}</Text>}
      </Stack>
    </Paper>
  );
};

export default ListCard;
