import { Avatar, Box, Card, Divider, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';

import { useIsMobile } from '@hooks/useIsMobile';
import InfoItem from './InfoItem';
import StatusBadges from './StatusBadges';
import { toBadgeList } from './badges';

/**
 * Tarjeta resumen de un detalle (primera tarjeta bajo el encabezado, siempre
 * abierta): título + badge, línea gris, divisor y datos sin ícono en 4 columnas
 * (2 en mobile). Con `avatar`, nombre, badge y línea gris van apilados a su lado.
 * Las acciones van en el encabezado (`PageBreadcrumbsHeader`), no acá.
 *
 * @example
 * <DetailSummaryCard title={fullName} subtitle={`@${username}`} badge={roles.map(rolBadge)}
 *   avatar={{ src, initials }} items={[{ label: 'Email', value: email, wide: true }]} />
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.title
 * @param {{label: string, color?: string, textColor?: string}
 *   | Array<{label: string, color?: string, textColor?: string}>} [props.badge] Uno o varios (roles).
 *   Sin `color` usa el primario.
 * @param {import('react').ReactNode} [props.subtitle] Línea gris.
 * @param {{src?: string | null, initials?: string, alt?: string}} [props.avatar] Avatar de 56 px;
 *   sin `src` (o si falla) muestra `initials`.
 * @param {Array<{label: string, value?: import('react').ReactNode, wide?: boolean} | false | null>} [props.items]
 *   `wide`: ocupa la fila entera en mobile (ej. email).
 * @param {import('react').ReactNode} [props.children] Contenido extra al pie.
 */
const DetailSummaryCard = ({ title, badge, subtitle, avatar, items = [], children }) => {
  const isMobile = useIsMobile();
  const badges = toBadgeList(badge);
  const datos = items.filter(Boolean);

  const titulo = (
    <Title order={3} miw={0} style={{ overflowWrap: 'anywhere' }}>
      {title}
    </Title>
  );
  const linea = subtitle && (
    <Text size="sm" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
      {subtitle}
    </Text>
  );

  return (
    <Card withBorder shadow="sm" data-testid="detail-summary-card">
      <Stack gap="md">
        {avatar ? (
          <Group gap="md" wrap="nowrap">
            <Avatar src={avatar.src ?? null} alt={avatar.alt} size={56} radius="md">
              {avatar.initials}
            </Avatar>
            <Stack gap={4} align="flex-start" miw={0}>
              {titulo}
              {badges.length > 0 && (
                <Group gap="xs">
                  <StatusBadges badges={badges} />
                </Group>
              )}
              {linea}
            </Stack>
          </Group>
        ) : (
          <Box>
            <Group gap="xs">
              {titulo}
              <StatusBadges badges={badges} />
            </Group>
            {linea}
          </Box>
        )}

        {datos.length > 0 && (
          <>
            <Divider />
            <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" verticalSpacing="md">
              {datos.map(({ label, value, wide }) => (
                <Box key={label} miw={0} style={wide && isMobile ? { gridColumn: '1 / -1' } : undefined}>
                  <InfoItem label={label} value={value} />
                </Box>
              ))}
            </SimpleGrid>
          </>
        )}

        {children}
      </Stack>
    </Card>
  );
};

export default DetailSummaryCard;
