import { Accordion, Box, Card, Divider, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';

import { useIsMobile } from '@hooks/useIsMobile';
import InfoItem from './InfoItem';

const COLUMNAS = { base: 1, sm: 2, md: 3 };

const Contenido = ({ items, children }) => {
  const datos = items?.filter(Boolean) ?? [];

  return (
    <Stack gap="md">
      {datos.length > 0 && (
        <SimpleGrid cols={COLUMNAS}>
          {datos.map((item) => (
            <InfoItem key={item.label} {...item} />
          ))}
        </SimpleGrid>
      )}
      {children}
    </Stack>
  );
};

/**
 * Secciones de un detalle.
 * - Escritorio: una tarjeta por sección (borde, ícono 24, título 18/600, bajada,
 *   divisor, datos en 3 columnas).
 * - Mobile: un solo `Accordion`, con la primera sección abierta (título 16/600,
 *   bajada 12 px).
 *
 * @example
 * <DetailSections sections={[{ value: 'vehiculo', title: 'Vehículo', subtitle: 'Unidad del mantenimiento',
 *   icon: <IconCar size={24} />, items: [{ icon: <IconCar size={16} />, label: 'Patente', value: patente }] }]} />
 *
 * @param {Object} props
 * @param {Array<{value: string, title: string, subtitle?: import('react').ReactNode,
 *   icon?: import('react').ReactNode,
 *   items?: Array<{label: string, value?: import('react').ReactNode, icon?: import('react').ReactNode} | false | null>,
 *   children?: import('react').ReactNode} | false | null>} props.sections
 *   Las entradas falsy se omiten (secciones condicionales). `icon` de 24 px; los de `items`, de 16.
 *   `children` va debajo de `items` (texto libre, tablas).
 * @param {string[]} [props.defaultValue] Secciones abiertas al montar en mobile (default: la primera).
 * @param {2|3|4|5|6} [props.titleOrder=4] Nivel de heading de los títulos en escritorio (3 si no hay tarjeta resumen
 *   con h3 encima; evita saltar de h2 a h4). El aspecto no cambia.
 */
const DetailSections = ({ sections = [], defaultValue, titleOrder = 4 }) => {
  const isMobile = useIsMobile();
  const visibles = sections.filter(Boolean);

  if (isMobile) {
    return (
      <Accordion
        multiple
        variant="separated"
        defaultValue={defaultValue ?? visibles.slice(0, 1).map(({ value }) => value)}
      >
        {visibles.map(({ value, title, subtitle, icon, items, children }) => (
          <Accordion.Item key={value} value={value}>
            <Accordion.Control icon={icon} aria-label={title} mih={64}>
              <Text fw={600}>{title}</Text>
              {subtitle && (
                <Text size="xs" c="dimmed">
                  {subtitle}
                </Text>
              )}
            </Accordion.Control>
            <Accordion.Panel>
              <Contenido items={items}>{children}</Contenido>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    );
  }

  return (
    <Stack gap="md">
      {visibles.map(({ value, title, subtitle, icon, items, children }) => (
        <Card key={value} withBorder shadow="sm">
          <Stack gap="md">
            <Group gap="xs" wrap="nowrap">
              {icon}
              <Box>
                <Title order={titleOrder} size="lg" fw={600} lh="lg" ff="inherit">
                  {title}
                </Title>
                {subtitle && (
                  <Text size="sm" c="dimmed">
                    {subtitle}
                  </Text>
                )}
              </Box>
            </Group>
            <Divider />
            <Contenido items={items}>{children}</Contenido>
          </Stack>
        </Card>
      ))}
    </Stack>
  );
};

export default DetailSections;
