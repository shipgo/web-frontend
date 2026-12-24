import { ActionIcon, Badge, Flex, Group, Stack, Text } from "@mantine/core";
import { IconBuildingStore, IconMapPin, IconTrash } from "@tabler/icons-react";

import { formatPeso } from "@domain/format";
import { useIsMobile } from "@hooks/useIsMobile";

import { TIPO_ENTREGA } from "@features/envios/constants";
import { formatDestinoEnvio } from "@features/envios/utils";

const ItemPaquete = ({ item, onRemove, isIncludedInTrip = false }) => {
  const isMobile = useIsMobile();
  const esRetiroSucursal = item.tipoEntrega === TIPO_ENTREGA.SUCURSAL;
  const codigo = item.codigoSeguimiento ?? `#${item.id}`;

  return (
    <>
      <Stack gap="0.25rem" mr="auto">
        <Group gap="xs">
          <Text size="sm" fw="500">
            {codigo}
          </Text>

          {isIncludedInTrip && (
            <Badge size="xs" variant="light">
              Incluido
            </Badge>
          )}
        </Group>

        <Flex align="center" gap="0.25rem" c="dimmed">
          {esRetiroSucursal ? <IconBuildingStore size={20} /> : <IconMapPin size={20} />}
          <Text size="sm">{formatDestinoEnvio(item, { completa: true })}</Text>
        </Flex>
      </Stack>

      <Text size="sm" c="dimmed">
        {formatPeso(item.peso)}
      </Text>

      {onRemove && (
        <ActionIcon
          color="red"
          size={isMobile ? 44 : undefined}
          aria-label={`Quitar envío ${codigo}`}
          variant="transparent"
          onClick={onRemove}
        >
          <IconTrash />
        </ActionIcon>
      )}
    </>
  );
};

export default ItemPaquete;
