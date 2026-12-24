import { Badge, Box, NumberFormatter, Stack, Text, Tooltip } from "@mantine/core";

import ProgressBar from "@components/ProgressBar";

import { IconAlertCircle } from "@tabler/icons-react";

// Los anchos en porcentaje se miden sobre el botón de `SelectableItemList`, que es
// 36 px más angosto que la fila (radio de 20 px + separación de 16 px). Se suma
// esa misma proporción de los 36 px (55 % = 19,8; 35 % = 12,6) para conservarlos.

/**
 * @param {{ vehicle: Object, pesoTotal: number, motivoNoDisponible?: string }} props
 *   `motivoNoDisponible`: si viene, el vehículo no se puede elegir (SHG-FE-118): se
 *   muestra el motivo en lugar de la barra de capacidad.
 */
const ItemVehiculo = ({ vehicle, pesoTotal, motivoNoDisponible }) => {
  const capacidad = vehicle.pesoMaximo ?? 0;
  const modeloLabel =
    [vehicle.modelo?.marca?.nombre, vehicle.modelo?.nombre]
      .filter(Boolean)
      .join(" ") || "Sin modelo";

  if (motivoNoDisponible) {
    return (
      <>
        <Box mr="auto" opacity={0.6}>
          <Text size="sm" fw="500">
            {vehicle.patente}
          </Text>

          <Text size="sm" c="dimmed">
            {modeloLabel}
          </Text>
        </Box>

        {/* El motivo ("En mantenimiento hasta 12/11 08:00") es largo: en mobile se parte
            en dos líneas en vez de cortarse con puntos suspensivos. */}
        <Badge
          color="orange"
          variant="light"
          radius="md"
          maw="calc(55% + 19.8px)"
          style={{
            textTransform: "none",
            whiteSpace: "normal",
            height: "auto",
            paddingBlock: 4,
            textAlign: "center",
            lineHeight: 1.3,
          }}
        >
          {motivoNoDisponible}
        </Badge>
      </>
    );
  }

  return (
    <>
      <Box mr="auto">
        <Text size="sm" fw="500">
          {vehicle.patente}
        </Text>

        <Text size="sm" c="dimmed">
          {modeloLabel}
        </Text>
      </Box>

      {capacidad < pesoTotal && (
        <Tooltip label="Capacidad insuficiente">
          <IconAlertCircle color="red" size={20} />
        </Tooltip>
      )}

      <Stack w="calc(35% + 12.6px)" gap="0.25rem">
        <Text size="sm" fw="500" c="dimmed">
          <NumberFormatter suffix=" kg" value={pesoTotal} /> /{" "}
          <NumberFormatter value={capacidad} suffix=" kg" />
        </Text>

        <ProgressBar inverseColor usedValue={pesoTotal} maxValue={capacidad || 1} />
      </Stack>
    </>
  );
};

export default ItemVehiculo;
