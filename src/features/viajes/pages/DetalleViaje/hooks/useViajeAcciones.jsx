import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconCheck } from '@tabler/icons-react';

import { viajeApi } from '@api';
import { useIsMobile } from '@hooks/useIsMobile';
import { crearManejadorDeAccion } from '@utils/crearManejadorDeAccion';

import CancelarViajeModalBody from '../components/CancelarViajeModalBody';

const handleAccionError = crearManejadorDeAccion('viaje');

/**
 * Acciones de ciclo de vida de Viaje disponibles en `DetalleViaje`
 * (`SHG-FE-012`). Cada una abre una confirmación, ejecuta la llamada real
 * (`api/viaje.api.js`), muestra un toast de resultado y dispara `onSuccess`
 * (refetch del detalle) si salió bien.
 *
 * "Iniciar" no se expone — solo el chofer asignado puede iniciar (backend
 * valida en ViajeService.iniciarViaje), y la web es exclusiva SU/AD (SHG-FE-083).
 * Mobile inicia desde ROLE_CHOFER en su propio repo.
 */
export const useViajeAcciones = (id, { onSuccess } = {}) => {
  const isMobile = useIsMobile();
  const confirmReanudar = () => {
    // Mismo guard contra doble click que `confirmFinalizar`.
    let isRunning = false;
    const modalId = modals.openConfirmModal({
      title: 'Reanudar viaje',
      centered: true,
      children: (
        <Text size="sm">
          ¿Querés reanudar el viaje #{id}?
        </Text>
      ),
      labels: { confirm: 'Sí, reanudar', cancel: 'Volver' },
      confirmProps: { color: 'green' },
      closeOnConfirm: false,
      onConfirm: async () => {
        if (isRunning) return;
        isRunning = true;
        modals.updateModal({ modalId, confirmProps: { color: 'green', loading: true } });
        try {
          await viajeApi.reanudar(id);
          notifications.show({
            title: 'Viaje reanudado',
            message: `El viaje #${id} volvió a estar en camino`,
            color: 'green',
            icon: <IconCheck />,
          });
          onSuccess?.();
        } catch (error) {
          handleAccionError(error, 'reanudar el viaje', 'Con problemas');
          // 409: el estado en pantalla puede estar viejo (otro usuario o el
          // chofer ya lo reanudó, o el chofer tiene otro viaje en camino).
          // 404: el viaje no existe o quedó fuera del alcance; releer muestra "no encontrado".
          const status = error.response?.status;
          if (status === 409 || status === 404) onSuccess?.();
        } finally {
          modals.close(modalId);
        }
      },
    });
  };

  const confirmFinalizar = () => {
    // Guard contra doble click (mismo patrón que `useBulkDelete`): cierra
    // sobre esta apertura del modal y descarta `onConfirm` repetidos.
    let isRunning = false;
    const modalId = modals.openConfirmModal({
      title: 'Finalizar viaje',
      centered: true,
      children: (
        <Text size="sm">
          Finalizar un viaje en camino es solo para emergencias. ¿Querés finalizar el viaje #{id}?
        </Text>
      ),
      labels: { confirm: 'Sí, finalizar', cancel: 'Volver' },
      confirmProps: { color: 'green' },
      closeOnConfirm: false,
      onConfirm: async () => {
        if (isRunning) return;
        isRunning = true;
        modals.updateModal({ modalId, confirmProps: { color: 'green', loading: true } });
        try {
          await viajeApi.finalizar(id);
          notifications.show({
            title: 'Viaje finalizado',
            message: `El viaje #${id} quedó Finalizado.`,
            color: 'green',
            icon: <IconCheck />,
          });
          onSuccess?.();
        } catch (error) {
          handleAccionError(error, 'finalizar el viaje', 'En camino');
        } finally {
          modals.close(modalId);
        }
      },
    });
  };

  const ejecutarCancelar = async (motivo) => {
    // El modal queda abierto (con el botón en loading) hasta que la request
    // termina, y recién ahí se cierra (éxito o error).
    try {
      await viajeApi.cancelar(id, { motivo: motivo?.trim() || undefined });
      notifications.show({
        title: 'Viaje cancelado',
        message: `El viaje #${id} quedó Cancelado.`,
        color: 'green',
        icon: <IconCheck />,
      });
      modals.closeAll();
      onSuccess?.();
    } catch (error) {
      modals.closeAll();
      handleAccionError(error, 'cancelar el viaje', 'Creado, Planificado, En carga, Listo para salir o Con problemas');
    }
  };

  const confirmCancelar = () => {
    modals.open({
      title: 'Cancelar viaje',
      centered: true,
      fullScreen: isMobile,
      children: (
        <CancelarViajeModalBody
          id={id}
          onCancelar={ejecutarCancelar}
          onVolver={() => modals.closeAll()}
        />
      ),
    });
  };

  return { confirmFinalizar, confirmReanudar, confirmCancelar };
};
