import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconX } from '@tabler/icons-react';

/**
 * Aviso según el resultado de una transición de estado (envío o viaje).
 *
 * - `409` → la entidad no está en un estado que permita la transición → toast
 *   de **warning** con el mensaje del backend (no es un error inesperado).
 * - `403` → rol sin permiso para la acción → toast de error puntual.
 * - Resto → error genérico (`console.error` + toast).
 *
 * @param {string} entidad - nombre en singular y masculino (ej: "envío").
 */
export const crearManejadorDeAccion = (entidad) => (error, accionLabel, estadosPermitidos) => {
  const status = error.response?.status;
  const backendMessage = error.response?.data?.message;

  if (status === 409) {
    notifications.show({
      title: 'Acción no disponible',
      message:
        backendMessage ||
        `Solo se puede ${accionLabel} cuando el ${entidad} está ${estadosPermitidos}.`,
      color: 'yellow',
      icon: <IconAlertTriangle />,
    });
    return;
  }

  if (status === 403) {
    notifications.show({
      title: 'Acción no permitida',
      message: backendMessage || 'No tenés permiso para hacer esto.',
      color: 'red',
      icon: <IconX />,
    });
    return;
  }

  console.error(`Error al ${accionLabel}:`, error);
  notifications.show({
    title: 'No se pudo completar la acción',
    message: backendMessage || `No se pudo ${accionLabel}. Probá de nuevo en unos minutos.`,
    color: 'red',
    icon: <IconX />,
  });
};
