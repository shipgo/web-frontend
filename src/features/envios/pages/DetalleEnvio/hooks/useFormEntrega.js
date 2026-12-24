import { useState } from 'react';
import { useForm } from '@mantine/form';

import { envioApi } from '@api';
import { applyApiError } from '@domain/apiError';

/** `DeliveryWordMismatchErrorResponse.code` (`SHG-BE-042`, mismo patrón aditivo que `captcha_invalid`). */
const DELIVERY_WORD_MISMATCH_CODE = 'delivery_word_mismatch';

/**
 * Parte común de los modales de entrega y de retiro en sucursal: los dos hacen
 * `PUT /api/envio/{id}/entregar` con `dniReceptor` y `palabraEntregaIngresada`.
 *
 * La llamada a la API vive acá (no en `useEnvioAcciones`) a propósito: si falla,
 * el modal queda abierto con lo ya tipeado para reintentar.
 *
 * - `tienePalabraEntrega === false` (`SHG-CONTRACT-025`): la palabra no se pide
 *   ni se manda; ausente = se pide.
 * - `delivery_word_mismatch` es un error del campo de la palabra.
 * - `ApiFieldError` marca los campos (`applyApiError`); además `onErrorInesperado`
 *   avisa (403/409/5xx/red).
 */
export const useFormEntrega = ({
  id,
  tienePalabraEntrega,
  mensajeDniRequerido,
  palabraObligatoria = false,
  fallbackMessage,
  onExito,
  onErrorInesperado,
}) => {
  const pideLaPalabra = tienePalabraEntrega !== false;
  const [submitting, setSubmitting] = useState(false);

  const form = useForm({
    initialValues: { dniReceptor: '', palabraEntregaIngresada: '' },
    validate: {
      dniReceptor: (value) => (value.trim() ? null : mensajeDniRequerido),
      palabraEntregaIngresada: (value) =>
        !palabraObligatoria || !pideLaPalabra || value.trim()
          ? null
          : 'Ingresá la palabra de entrega.',
    },
  });

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const body = { dniReceptor: values.dniReceptor.trim() };
      const palabra = values.palabraEntregaIngresada.trim();
      if (pideLaPalabra && palabra) body.palabraEntregaIngresada = palabra;
      await envioApi.entregar(id, body);
      onExito();
    } catch (error) {
      if (error?.response?.data?.code === DELIVERY_WORD_MISMATCH_CODE) {
        form.setFieldError(
          'palabraEntregaIngresada',
          error.response.data.message || 'La palabra de entrega ingresada no coincide.',
        );
        return;
      }

      const message = applyApiError(form, error, { fallbackMessage });
      onErrorInesperado?.(message, error);
    } finally {
      setSubmitting(false);
    }
  };

  return { form, pideLaPalabra, submitting, onSubmit: form.onSubmit(handleSubmit) };
};
