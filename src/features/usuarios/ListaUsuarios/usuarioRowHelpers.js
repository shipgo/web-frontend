import { timeFromNow, toLocalDate } from '@utils/dates';

/** Fecha de alta de un usuario del listado, con formato; `null` si no vino. */
export const fechaRegistro = (usuario) => {
  const fecha = usuario.fechaCreacion || usuario.createdAt || usuario.fecha;
  return fecha ? { fecha: toLocalDate(fecha), relativa: timeFromNow(fecha) } : null;
};

/** Nombre accesible del checkbox de selección (tabla y tarjeta). */
export const etiquetaSeleccion = (usuario, { self, manageable }) => {
  if (self) return 'No podés seleccionar tu propio usuario';
  if (!manageable) return `No podés seleccionar a ${usuario.username}`;
  return `Seleccionar usuario ${usuario.username}`;
};
