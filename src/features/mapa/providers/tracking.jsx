import { useMemo } from 'react';

import { TrackingContext } from '../contexts/tracking';
import { useTrackingStream } from '../hooks/useTrackingStream';
import { useViajesEnCurso } from '../hooks/useViajesEnCurso';
import { useCalculoViajesConUbicacion } from '../hooks/useCalculoViajesConUbicacion';

/**
 * Provee a todo el mapa una única suscripción SSE a /api/tracking/stream
 * (novedades de los viajes en_camino de las sucursales a las que el usuario
 * tiene acceso) junto con el listado de viajes en curso real y, calculados una
 * sola vez, esos viajes con su ubicación (`useViajesConUbicacion`).
 */
const TrackingProvider = ({ children }) => {
  const { locationsByViajeId, viajesFinalizados, viajesNuevosTick, status } =
    useTrackingStream();
  const { viajes: viajesEnCurso, isLoading } = useViajesEnCurso(viajesNuevosTick);

  const viajesActivos = useMemo(
    () => viajesEnCurso.filter((viaje) => !viajesFinalizados.has(viaje.id)),
    [viajesEnCurso, viajesFinalizados],
  );
  const viajes = useCalculoViajesConUbicacion(viajesActivos, locationsByViajeId);
  const value = useMemo(
    () => ({ viajesActivos, viajes, locationsByViajeId, status, isLoading }),
    [viajesActivos, viajes, locationsByViajeId, status, isLoading],
  );

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
};

export default TrackingProvider;
