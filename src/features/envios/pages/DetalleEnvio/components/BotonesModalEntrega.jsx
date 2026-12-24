import { Button, Group } from '@mantine/core';

import { useFieldSize } from '@components/useFieldSize';
import { useIsMobile } from '@hooks/useIsMobile';

/** "Volver" + envío de los modales de entrega y de retiro en sucursal. */
const BotonesModalEntrega = ({ confirmLabel, submitting, onVolver }) => {
  const size = useFieldSize();
  const isMobile = useIsMobile();

  return (
    <Group justify="flex-end" grow={isMobile}>
      <Button variant="default" size={size} onClick={onVolver} disabled={submitting}>
        Volver
      </Button>
      <Button type="submit" color="green" size={size} loading={submitting}>
        {confirmLabel}
      </Button>
    </Group>
  );
};

export default BotonesModalEntrega;
