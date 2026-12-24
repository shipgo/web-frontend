import {
  ActionIcon,
  Badge,
  Box,
  Divider,
  Group,
  Text,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { useHover } from '@mantine/hooks';
import { IconBrandWhatsapp } from '@tabler/icons-react';

import { useIsMobile } from '@hooks/useIsMobile';
import { digitosWhatsapp, formatFechaHora } from '@domain/format';
import { useSelectedViaje } from '../contexts/selectedViaje';
import { getEstadoEtaViaje } from '../utils/estadoEtaViaje';

const MapListadoViajesItem = ({ viaje, isLast }) => {
  const isMobile = useIsMobile();
  const { hovered, ref } = useHover();
  const { selectedViajeId, setSelectedViajeId } = useSelectedViaje();

  const isSelected = selectedViajeId === viaje.id;
  const { estado, eta, etaFuente } = getEstadoEtaViaje(viaje, viaje.ultimaActualizacion);
  const chofer = viaje.chofer;

  const handleWhatsApp = (e) => {
    e.stopPropagation();
    const digitos = digitosWhatsapp(chofer?.prefijo, chofer?.telefono);
    if (!digitos) return;
    window.open(`https://wa.me/54${digitos}`, '_blank');
  };

  return (
    <>
      <Box
        ref={ref}
        px="md"
        py="sm"
        style={{ cursor: 'pointer' }}
        onClick={() => setSelectedViajeId(viaje.id)}
        bg={isSelected ? 'var(--mantine-color-blue-light)' : hovered ? 'var(--mantine-color-default-hover)' : undefined}
      >
        <Group justify="space-between" mb={4}>
          {/* FE-38: la fila no puede ser un botón (adentro está el de WhatsApp),
              así que la patente es el control de teclado. Su click sube a la caja. */}
          <UnstyledButton aria-current={isSelected ? 'true' : undefined}>
            <Text component="span" display="block" fw={700} size="sm">
              {viaje.patente}
            </Text>
          </UnstyledButton>
          <Badge variant="light" color={estado.color} size="sm">
            {estado.label}
          </Badge>
        </Group>

        <Group justify="space-between">
          <Group gap={6}>
            <Text size="sm" c="dimmed">
              {viaje.choferNombre}
            </Text>
            {chofer?.telefono && (
              <Tooltip label="Contactar por WhatsApp" position="right">
                <ActionIcon
                  variant="subtle"
                  color="green"
                  size={isMobile ? 44 : 'sm'}
                  onClick={handleWhatsApp}
                  aria-label={`Contactar a ${viaje.choferNombre || 'chofer'} por WhatsApp`}
                >
                  <IconBrandWhatsapp size={14} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
          <Text size="xs" c="dimmed">
            {viaje.sucursalNombre}
          </Text>
        </Group>

        <Group gap="xs" mt={4}>
          <Text size="xs" c="dimmed">
            Llegada estimada: {eta ? formatFechaHora(eta) : '—'}
            {etaFuente === 'planificada' ? ' (según plan)' : ''}
          </Text>
        </Group>
      </Box>
      {!isLast && <Divider />}
    </>
  );
};

export default MapListadoViajesItem;
