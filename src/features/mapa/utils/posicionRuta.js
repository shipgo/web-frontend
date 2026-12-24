const DISTANCIA_MINIMA_M = 200;
const INTERVALO_MINIMO_MS = 60_000;
const METROS_POR_GRADO = 111_320;

/** Distancia aproximada en metros entre dos `[lng, lat]` cercanos. */
const distanciaMetros = ([lng1, lat1], [lng2, lat2]) => {
  const x = (lng2 - lng1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.hypot(x, lat2 - lat1) * METROS_POR_GRADO;
};

const hayQueMover = (ancla, viaje) => {
  if (!ancla) return true;
  if (distanciaMetros(ancla.posicion, viaje.currentLocation) < DISTANCIA_MINIMA_M) return false;
  // Se compara el reloj de las propias ubicaciones; sin timestamp no se frena.
  const transcurrido = Math.abs(new Date(viaje.ultimaActualizacion) - new Date(ancla.timestamp));
  return !(transcurrido < INTERVALO_MINIMO_MS);
};

/**
 * Posición estabilizada de cada viaje, para pedir la ruta a Mapbox sin hacer un
 * pedido (pago) por ping: sólo cambia si el camión se alejó al menos 200 m y
 * pasó al menos un minuto desde la anterior.
 *
 * @param {Object<string, {posicion: [number, number], timestamp: *}>} anclas
 * @param {Array<{id, currentLocation, ultimaActualizacion}>} viajes
 * @returns las mismas `anclas` si no cambió ninguna.
 */
export const actualizarAnclas = (anclas, viajes) => {
  const cambios = viajes
    .filter((viaje) => viaje.currentLocation && hayQueMover(anclas[viaje.id], viaje))
    .map((viaje) => [
      viaje.id,
      { posicion: viaje.currentLocation, timestamp: viaje.ultimaActualizacion },
    ]);

  return cambios.length === 0 ? anclas : { ...anclas, ...Object.fromEntries(cambios) };
};
