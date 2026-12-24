import { estadoLabel } from '@domain/estados';
import { formatDestinoEnvio } from '@features/envios/utils';
import { TIPO_ENTREGA } from '@features/envios/constants';
import { toLocalDateTime } from '@utils/dates';

/** Fecha de alta = `historialEstado` con `estado === 'creado'` (idéntico a la tabla). */
const fechaAlta = (envio) =>
  (envio.historialEstado ?? []).find((h) => h.estado === 'creado')?.fechaHoraInicio ?? null;

/** Nombre y apellido del envío: son los del destinatario (FE-08, ver `DetalleEnvio`). */
const nombreCompleto = (envio) =>
  `${envio.nombre ?? ''} ${envio.apellido ?? ''}`.trim();

const esRetiro = (envio) => envio.tipoEntrega === TIPO_ENTREGA.SUCURSAL;

/** FE-09: un retiro en sucursal no trae `destino`; el texto sale de la sucursal. */
const direccionDestino = (envio) => {
  if (esRetiro(envio)) return formatDestinoEnvio(envio);
  const d = envio.destino ?? {};
  return [d.nombreCalle, d.numeroCalle].filter(Boolean).join(' ');
};

/**
 * Localidad del destino. La decide `tipoEntrega`, no la presencia de `destino`:
 * una fila `sucursal` heredada puede traer un `destino` que no corresponde.
 */
const localidadDestino = (envio) =>
  esRetiro(envio) ? envio.sucursalEntrega?.puntoEntrega?.localidad : envio.destino?.localidad;

/** Columnas del CSV de envíos (encabezados es-AR, ver `useCsvExport`). */
export const ENVIOS_CSV_COLUMNS = [
  { header: 'Código de seguimiento', value: (e) => e.codigoSeguimiento },
  { header: 'Destinatario', value: nombreCompleto },
  { header: 'Email destinatario', value: (e) => e.emailReceptor },
  { header: 'Email remitente', value: (e) => e.emailRemitente },
  { header: 'Teléfono', value: (e) => [e.prefijo, e.telefono].filter(Boolean).join(' ') },
  { header: 'Dirección de destino', value: direccionDestino },
  { header: 'Localidad', value: (e) => localidadDestino(e)?.nombre },
  { header: 'Provincia', value: (e) => localidadDestino(e)?.provincia?.nombre },
  { header: 'Estado', value: (e) => estadoLabel('envio', e.estado) },
  { header: 'Fecha de creación', value: (e) => toLocalDateTime(fechaAlta(e)) },
];
