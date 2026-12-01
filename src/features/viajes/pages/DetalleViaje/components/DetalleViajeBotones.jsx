import { Button } from '@mantine/core';
import { IconBan, IconEdit, IconFlagCheck, IconPlayerPlay } from '@tabler/icons-react';

import { BUTTON_ACTION_TEXT_COLOR } from '@domain/estados';
import { useAuthStore } from '@stores/auth.store';

import { puedeCancelar, puedeEditar, puedeFinalizar, puedeReanudar } from '../acciones';

/** Acciones del viaje en el encabezado (escritorio; en mobile van en la barra fija). */
const DetalleViajeBotones = ({ estado, onEditar, onFinalizar, onReanudar, onCancelar }) => {
  const user = useAuthStore((state) => state.user);

  return (
    <>
      {puedeEditar(user, estado) && (
        <Button leftSection={<IconEdit size={18} />} onClick={onEditar}>
          Editar
        </Button>
      )}

      {/* `c={BUTTON_ACTION_TEXT_COLOR.*}`: ver ese comentario en
          `@domain/estados` — sin esto, "Finalizar"/"Cancelar" no llegan
          a 4.5:1 (axe-core `color-contrast`, SHG-FE-045). */}
      {puedeFinalizar(user, estado) && (
        <Button
          variant="light"
          color="green"
          c={BUTTON_ACTION_TEXT_COLOR.green}
          leftSection={<IconFlagCheck size={18} />}
          onClick={onFinalizar}
        >
          Finalizar
        </Button>
      )}
      {puedeReanudar(user, estado) && (
        <Button
          variant="light"
          color="green"
          c={BUTTON_ACTION_TEXT_COLOR.green}
          leftSection={<IconPlayerPlay size={18} />}
          onClick={onReanudar}
        >
          Reanudar
        </Button>
      )}
      {puedeCancelar(user, estado) && (
        <Button
          variant="light"
          color="red"
          c={BUTTON_ACTION_TEXT_COLOR.red}
          leftSection={<IconBan size={18} />}
          onClick={onCancelar}
        >
          Cancelar viaje
        </Button>
      )}
    </>
  );
};

export default DetalleViajeBotones;
