import { Stack, Text, TextInput } from '@mantine/core';

import { useFieldSize } from '@components/useFieldSize';

import { useFormEntrega } from '../hooks/useFormEntrega';
import BotonesModalEntrega from './BotonesModalEntrega';

/**
 * Contenido del modal de "Confirmar retiro" en sucursal (`SHG-FE-080`,
 * `SHG-CONTRACT-012`). Reusa el mismo endpoint que `EntregarModalBody`
 * (`PUT /api/envio/{id}/entregar`, `SHG-BE-042`/`SHG-BE-061`) — sin body
 * distinto, sin endpoint nuevo — pero a diferencia de la entrega a domicilio
 * (donde el chofer no siempre tiene la palabra a mano), acá **ambos** campos
 * son obligatorios: el empleado está parado en el mostrador con el
 * destinatario en frente, así que siempre puede pedirle DNI + la palabra de
 * entrega.
 *
 * Con `tienePalabraEntrega === false` (`SHG-CONTRACT-025`) el envío no tiene
 * palabra: el campo no se muestra, no es obligatorio y no se manda. Con el
 * campo ausente se mantiene el comportamiento anterior (obligatoria). El
 * formato (dos palabras, ej. `LUNA-PERRO`) no se valida ni se transforma acá:
 * el backend ignora mayúsculas, tildes, guiones y espacios.
 *
 * Errores posibles (`ENDPOINTS.md §4` sección "retiro en sucursal",
 * `coordination/backend.md` 2026-09-22):
 * - `dniReceptor` vacío → `ApiFieldError` estándar (`applyApiError`).
 * - Palabra que no coincide → `400 { code: "delivery_word_mismatch" }`,
 *   mismo tratamiento que `EntregarModalBody` (error de campo, modal abierto).
 * - `envio.tipoEntrega !== 'sucursal'` o `envio.sucursal !== envio.sucursalEntrega`
 *   (validación server-side de `SHG-BE-061`, `validarRetiroEnSucursal`) → `400`
 *   `{ statusCode, message }` simple, sin `code` — no debería pasar si el botón
 *   se oculta bien (`puedeConfirmarRetiro`), pero si el backend lo rechaza
 *   igual, el mensaje ya es humano y se muestra vía `onErrorInesperado` (toast),
 *   nunca un 400 crudo.
 */
const ConfirmarRetiroModalBody = ({
  id,
  tienePalabraEntrega,
  onRetirado,
  onErrorInesperado,
  onVolver,
}) => {
  const size = useFieldSize();
  const { form, pideLaPalabra, submitting, onSubmit } = useFormEntrega({
    id,
    tienePalabraEntrega,
    mensajeDniRequerido: 'Ingresá el DNI de quien retira.',
    palabraObligatoria: true,
    fallbackMessage: 'No se pudo confirmar el retiro del envío. Probá de nuevo.',
    onExito: onRetirado,
    onErrorInesperado,
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap="sm">
        <Text size="sm">
          Confirmá el retiro del envío <strong>#{id}</strong>.{' '}
          {pideLaPalabra
            ? 'Pedile al destinatario su DNI y la palabra de entrega.'
            : 'Pedile al destinatario su DNI.'}
        </Text>
        <TextInput
          size={size}
          label="DNI de quien retira"
          placeholder="Ej: 30111222"
          required
          {...form.getInputProps('dniReceptor')}
        />
        {pideLaPalabra && (
          <TextInput
            size={size}
            label="Palabra de entrega"
            description="Pedile al destinatario que te la diga."
            placeholder="Ej: LUNA-PERRO"
            required
            {...form.getInputProps('palabraEntregaIngresada')}
          />
        )}
        <BotonesModalEntrega
          confirmLabel="Sí, confirmar retiro"
          submitting={submitting}
          onVolver={onVolver}
        />
      </Stack>
    </form>
  );
};

export default ConfirmarRetiroModalBody;
