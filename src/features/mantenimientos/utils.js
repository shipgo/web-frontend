import { toLocalDateTimeString } from '@utils/dates';

export { toLocalDateTimeString };

/**
 * `values` del form (`MANTENIMIENTO_SCHEMA`) -> `MantenimientoReqDTO` del backend.
 * `fechaHoraRegistro` lo resuelve el backend en el alta; en edición se puede
 * pasar `fechaHoraRegistro` para que el `modelMapper` del backend no lo pise con
 * `null` (ver bitácora de `SHG-FE-020`).
 *
 * @param {Object} values
 * @param {{ fechaHoraRegistro?: string }} [extra]
 */
export const buildMantenimientoReqDTO = (values, extra = {}) => {
  const payload = {
    nombreMecanico: values.nombreMecanico.trim(),
    apellidoMecanico: values.apellidoMecanico.trim(),
    vehiculoID: Number(values.vehiculoID),
    tipoMantenimientoID: Number(values.tipoMantenimientoID),
    fechaHoraMantenimiento: toLocalDateTimeString(values.fechaHoraMantenimiento),
    fechaHoraFin: toLocalDateTimeString(values.fechaHoraFin),
    descripcion: values.descripcion?.trim() ? values.descripcion.trim() : null,
  };

  if (extra.fechaHoraRegistro) {
    payload.fechaHoraRegistro = toLocalDateTimeString(extra.fechaHoraRegistro);
  }

  return payload;
};

/**
 * `MantenimientoDTO` del backend -> `values` iniciales del form (inversa de
 * `buildMantenimientoReqDTO`). Los ids van como string (valor de `Select`) y la
 * fecha como `Date` (lo que espera el `DateTimePicker` de este stack, igual que
 * `EditarViaje`).
 *
 * @param {Object} mantenimiento - `MantenimientoDTO`
 */
export const buildMantenimientoFormValues = (mantenimiento) => ({
  nombreMecanico: mantenimiento.nombreMecanico ?? '',
  apellidoMecanico: mantenimiento.apellidoMecanico ?? '',
  vehiculoID: mantenimiento.vehiculo?.id != null ? String(mantenimiento.vehiculo.id) : '',
  tipoMantenimientoID:
    mantenimiento.tipoMantenimiento?.id != null
      ? String(mantenimiento.tipoMantenimiento.id)
      : '',
  fechaHoraMantenimiento: mantenimiento.fechaHoraMantenimiento
    ? new Date(mantenimiento.fechaHoraMantenimiento)
    : null,
  fechaHoraFin: mantenimiento.fechaHoraFin ? new Date(mantenimiento.fechaHoraFin) : null,
  descripcion: mantenimiento.descripcion ?? '',
});
