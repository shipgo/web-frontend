import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { SALIR_SIN_GUARDAR } from '@copy/common';

/**
 * "Cancelar" de los formularios: sale directo si no hay cambios y, si los hay,
 * pide confirmación.
 *
 * @param {() => void} onSalir
 * @param {Object} [opciones]
 * @param {boolean} [opciones.fullScreen] Modal a pantalla completa.
 * @returns {(hayCambios: boolean) => void}
 */
export const useConfirmarSalida = (onSalir, { fullScreen = false } = {}) =>
  (hayCambios) => {
    if (!hayCambios) {
      onSalir();
      return;
    }

    modals.openConfirmModal({
      title: SALIR_SIN_GUARDAR.titulo,
      ...(fullScreen && { fullScreen }),
      children: <Text size="sm">{SALIR_SIN_GUARDAR.mensaje}</Text>,
      labels: { confirm: SALIR_SIN_GUARDAR.salir, cancel: SALIR_SIN_GUARDAR.seguir },
      confirmProps: { color: 'red' },
      cancelProps: { variant: 'subtle' },
      groupProps: { gap: 'xs' },
      onConfirm: onSalir,
    });
  };
