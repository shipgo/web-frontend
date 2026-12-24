import { Stack, Text, TextInput } from '@mantine/core';

import { useFieldSize } from '@components/useFieldSize';

import { useFormEntrega } from '../hooks/useFormEntrega';
import BotonesModalEntrega from './BotonesModalEntrega';

/**
 * Contenido del modal de "Entregar envío" (`SHG-FE-058`, fix de la regresión P1
 * de `SHG-BE-042`: el body de `PUT /api/envio/{id}/entregar` pasó a ser
 * obligatorio — `EntregaEnvioReqDTO { dniReceptor (@NotEmpty), palabraEntregaIngresada? }`).
 *
 * - `dniReceptor`: obligatorio, texto libre (el backend no valida formato,
 *   sólo que no esté vacío).
 * - `palabraEntregaIngresada`: opcional — el operador la pide de palabra al
 *   destinatario si la tiene a mano. `palabraEntrega` no está en `EnvioDTO`
 *   (nunca se expone al staff); sólo se sabe si el envío tiene palabra
 *   gracias a `tienePalabraEntrega` (`SHG-CONTRACT-024`). Con `tienePalabraEntrega ===
 *   false` (`SHG-CONTRACT-025`) el campo no se muestra ni se manda; con el
 *   campo ausente se mantiene el comportamiento anterior (se ofrece). El
 *   formato (dos palabras, ej. `LUNA-PERRO`) no se valida ni se transforma acá:
 *   el backend ignora mayúsculas, tildes, guiones y espacios.
 *
 * El envío y el manejo de errores están en `useFormEntrega`: el modal no se
 * cierra hasta tener el resultado (a diferencia de `ejecutarFalloEntrega`).
 */
const EntregarModalBody = ({
  id,
  tienePalabraEntrega,
  onEntregado,
  onErrorInesperado,
  onVolver,
}) => {
  const size = useFieldSize();
  const { form, pideLaPalabra, submitting, onSubmit } = useFormEntrega({
    id,
    tienePalabraEntrega,
    mensajeDniRequerido: 'Ingresá el DNI de quien recibe.',
    fallbackMessage: 'No se pudo marcar el envío como entregado. Probá de nuevo.',
    onExito: onEntregado,
    onErrorInesperado,
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap="sm">
        <Text size="sm">
          ¿Confirmás que el envío <strong>#{id}</strong> fue entregado?
        </Text>
        <TextInput
          size={size}
          label="DNI de quien recibe"
          placeholder="Ej: 30111222"
          required
          {...form.getInputProps('dniReceptor')}
        />
        {pideLaPalabra && (
          <TextInput
            size={size}
            label="Palabra de entrega"
            description="Opcional. Si el destinatario la tiene, ingresala."
            placeholder="Ej: LUNA-PERRO"
            {...form.getInputProps('palabraEntregaIngresada')}
          />
        )}
        <BotonesModalEntrega
          confirmLabel="Sí, entregar"
          submitting={submitting}
          onVolver={onVolver}
        />
      </Stack>
    </form>
  );
};

export default EntregarModalBody;
