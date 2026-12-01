import { Badge } from '@mantine/core';

/**
 * Badges de estado/rol/tipo de `ListCard` y `DetailSummaryCard` (uso interno).
 * Sin `color` usa el primario, con el token de texto que cumple contraste en oscuro.
 */
const StatusBadges = ({ badges }) =>
  badges.map(({ label, color, textColor }) => (
    <Badge
      key={label}
      color={color}
      c={textColor ?? (color ? undefined : 'var(--shg-badge-text-primary)')}
      variant="light"
      radius="md"
    >
      {label}
    </Badge>
  ));

export default StatusBadges;
