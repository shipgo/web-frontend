import { Box, Group, Text } from '@mantine/core';

import { EMPTY } from '@domain/format';

/**
 * Dato de un detalle: etiqueta (12 px, mayúscula, 600, gris) y valor (14 px, 500).
 * Sin valor (`null`, `undefined` o `''`) muestra "—"; el `0` se muestra.
 *
 * @example
 * <InfoItem icon={<IconMapPin size={16} />} label="Localidad" value={localidad?.nombre} />
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {import('react').ReactNode} [props.value]
 * @param {import('react').ReactNode} [props.icon] Ícono de 16 px, sin color propio (sólo en secciones).
 */
const InfoItem = ({ icon, label, value }) => (
  <Box miw={0}>
    <Group gap="xs" mb={4} wrap="nowrap">
      {icon}
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
    </Group>
    <Text component="div" size="sm" fw={500} style={{ overflowWrap: 'anywhere' }}>
      {value === null || value === undefined || value === '' ? EMPTY : value}
    </Text>
  </Box>
);

export default InfoItem;
