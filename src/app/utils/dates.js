import dayjs from "dayjs";

import { formatDesdeAhora, formatFecha, formatFechaHora } from "@domain/format";

/**
 * Wrappers históricos sobre `@domain/format` (fuente única de formato).
 * Fecha vacía / inválida (`null`, `undefined`, texto no parseable) -> `EMPTY`
 * (`—`, de `@domain/format`), el mismo texto en pantalla y en el CSV.
 */
export const toLocalDate = (date, format) => formatFecha(date, format);

export const toLocalDateTime = (date, format) => formatFechaHora(date, format);

export const timeFromNow = (date) => formatDesdeAhora(date);

const LOCAL_DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss";

/**
 * Formato de los campos `java.time.LocalDateTime` del backend: Jackson usa
 * `ISO_LOCAL_DATE_TIME`, que NO acepta offset ni zona (`Z`, `+00:00`).
 *
 * ⚠️ No usar `toISOString()`: convierte a UTC, agrega `Z` y milisegundos (rompe
 * el parseo) y corre la hora ~3 h (AR = UTC-3). Se manda la hora de pared que
 * eligió la persona.
 *
 * @param {Date|string|number|import("dayjs").Dayjs|null|undefined} value
 * @returns {string|null} `null` si no hay fecha o no es válida.
 */
export const toLocalDateTimeString = (value) => {
  if (value == null) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(LOCAL_DATE_TIME_FORMAT) : null;
};
