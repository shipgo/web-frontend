import { toLocalDateTimeString } from "@utils/dates";

export { toLocalDateTimeString };

/**
 * `enviosIncluidos` (Map, ver `contexts/EnviosFormProvider.jsx`) -> `enviosPuntoEntrega`
 * de `ViajeReqDTO` (`CONTRACTS.md §8`). El orden del array = el orden de
 * inserción del Map = el orden en que el backend arma los recorridos.
 *
 * Cada entrada del Map ya es 1:1 con un recorrido: `puntoEntregaID` XOR
 * `sucursalDestinoID` (uno de los dos siempre `null`, igual que
 * `EditarViaje` — el backend valida que sea exactamente uno de los dos).
 *
 * Blindaje (`SHG-FE-086`): una entrada con **ambos** `null` es un dato
 * inconsistente (nunca debería armarse desde la UI — ver
 * `ListadoEnviosPendientes.handleOnSelectedAction` — pero si por algún motivo
 * llega una, filtrarla acá es la última barrera antes de mandarle al backend
 * un `enviosPuntoEntrega` que va a rebotar con `400 BadRequestException`,
 * `CONTRACTS.md §8`) en vez de silenciarse en un recorrido sin destino.
 */
export const buildEnviosPuntoEntrega = (enviosIncluidos) =>
  Array.from(enviosIncluidos.values())
    .filter(
      ({ puntoEntregaID, sucursalDestinoID }) =>
        puntoEntregaID != null || sucursalDestinoID != null,
    )
    .map(({ puntoEntregaID, sucursalDestinoID, packages }) => ({
      enviosID: Array.from(packages.keys()),
      puntoEntregaID: puntoEntregaID ?? null,
      sucursalDestinoID: sucursalDestinoID ?? null,
    }));

/**
 * Detecta envíos que serían filtrados por `buildEnviosPuntoEntrega`
 * (entrada con `puntoEntregaID` y `sucursalDestinoID` ambos `null`).
 * Utilizado por validación del form para mostrar error visible.
 *
 * SHG-FE-089: reporta qué envíos van a desaparecer si se manda el viaje,
 * para que el usuario corrija antes de intentar crear/editar.
 *
 * @param {Map} enviosIncluidos
 * @returns {string[]} array de códigos de seguimiento de envíos con destino inválido (fallback a id si falta).
 */
export const getInvalidEnvios = (enviosIncluidos) => {
  const invalid = [];
  Array.from(enviosIncluidos.values()).forEach((entry) => {
    if (entry.puntoEntregaID == null && entry.sucursalDestinoID == null) {
      // Todos los envíos de esta entrada tienen el mismo destino nulo.
      Array.from(entry.packages.values()).forEach((envio) => {
        invalid.push(envio.codigoSeguimiento || String(envio.id));
      });
    }
  });
  return invalid;
};

/**
 * Arma el `ViajeReqDTO` completo a partir de los `values` del form.
 * `responsable`/`sucursal` los resuelve el backend server-side; las fechas
 * reales (`fechaHoraInicio`/`fechaHoraFin`) NO se mandan en creación —
 * quedan `null` hasta `iniciar`/`finalizar` (SHG-BE-021).
 */
export const buildViajeReqDTO = (values) => ({
  viaje: {
    fechaHoraInicioPlanificada: toLocalDateTimeString(
      values.fechaHoraInicioPlanificada,
    ),
    fechaHoraFinPlanificada: toLocalDateTimeString(
      values.fechaHoraFinPlanificada,
    ),
    vehiculoID: Number(values.vehiculo.id),
    choferesID: values.choferes.map((chofer) => Number(chofer.id)),
  },
  enviosPuntoEntrega: buildEnviosPuntoEntrega(values.enviosIncluidos),
});
