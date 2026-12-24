import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';

import { trackingApi } from '@api/tracking.api';
import { actualizarAnclas } from '../utils/posicionRuta';

const getChoferNombre = (chofer) =>
  chofer ? `${chofer.nombre ?? ''} ${chofer.apellido ?? ''}`.trim() : 'Sin chofer asignado';

const soloData = (resultados) => resultados.map((resultado) => resultado.data);

/**
 * Viajes en curso enriquecidos con su última ubicación conocida: prioriza el
 * stream SSE en vivo (`locationsByViajeId`) y cae a
 * `GET /api/tracking/viaje/{id}/last` para los que todavía no emitieron
 * ningún ping por ese canal (recién abierto el mapa, o el chofer no reportó
 * ubicación desde que se generó el viaje).
 *
 * Lo llama una sola vez `TrackingProvider`; los componentes leen el resultado
 * con `useViajesConUbicacion`.
 *
 * Devuelve, por cada viaje: `patente`, `choferNombre`, `sucursalNombre`,
 * `currentLocation` (`[lng, lat]` o `null` si no hay ninguna ubicación
 * todavía), `ultimaActualizacion` (timestamp de esa ubicación), `velocidad` y
 * `posicionRuta` (`currentLocation` estabilizada, sólo para pedir la ruta).
 */
export const useCalculoViajesConUbicacion = (viajesActivos, locationsByViajeId) => {
  const viajesSinUbicacionLive = useMemo(
    () => viajesActivos.filter((viaje) => !locationsByViajeId[viaje.id]),
    [viajesActivos, locationsByViajeId],
  );
  const ubicacionesIniciales = useQueries({
    queries: viajesSinUbicacionLive.map((viaje) => ({
      queryKey: ['ultima-ubicacion', viaje.id],
      queryFn: () => trackingApi.getUltimaUbicacion(viaje.id),
      retry: false,
      staleTime: 30_000,
    })),
    combine: soloData,
  });
  const ubicacionInicialPorViajeId = useMemo(
    () =>
      Object.fromEntries(
        viajesSinUbicacionLive.map((viaje, index) => [viaje.id, ubicacionesIniciales[index]]),
      ),
    [viajesSinUbicacionLive, ubicacionesIniciales],
  );

  const viajes = useMemo(
    () =>
      viajesActivos.map((viaje) => {
        const ubicacion = locationsByViajeId[viaje.id] ?? ubicacionInicialPorViajeId[viaje.id];
        return {
          ...viaje,
          patente: viaje.vehiculo?.patente ?? 'Sin patente',
          choferNombre: getChoferNombre(viaje.chofer),
          sucursalNombre: viaje.sucursal?.nombre,
          currentLocation: ubicacion ? [ubicacion.longitud, ubicacion.latitud] : null,
          ultimaActualizacion: ubicacion?.timestamp ?? null,
          velocidad: ubicacion?.velocidad ?? null,
        };
      }),
    [viajesActivos, locationsByViajeId, ubicacionInicialPorViajeId],
  );

  const [anclas, setAnclas] = useState({});
  const anclasActuales = actualizarAnclas(anclas, viajes);
  if (anclasActuales !== anclas) setAnclas(anclasActuales);

  return useMemo(
    () =>
      viajes.map((viaje) => ({
        ...viaje,
        posicionRuta: anclasActuales[viaje.id]?.posicion ?? null,
      })),
    [viajes, anclasActuales],
  );
};
