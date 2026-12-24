import { useEffect, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { viajeApi } from '@api/viaje.api';
import { esEstadoTerminal } from '@domain/estados';
import { fetchMapboxDirections } from '@utils/mapboxDirections';
import { ordenarParadas } from '../utils/recorridos';
import { useViajeProgreso } from './useViajeProgreso';

/**
 * Ruta y progreso del viaje seleccionado en el mapa en vivo.
 *
 * - Paradas: `recorridos` reales del viaje (`viajeApi.getById`, mismo
 *   endpoint que `DetalleViaje`/`EditarViaje` — `viajeApi.getRuta` ya no
 *   existe), ordenados por `orden`, con coords de `puntoEntrega`/`sucursalDestino`.
 * - Progreso: snapshot de `SHG-BE-015` (`useViajeProgreso`).
 * - Waypoints para Mapbox Directions = posición actual (la pasa el caller —
 *   `posicionRuta`, la ubicación estabilizada del viaje) + coords de las
 *   paradas PENDIENTES, en orden. Si todavía no hay ninguna posición conocida,
 *   se usa la sucursal de origen del viaje como punto de partida. Sin paradas
 *   pendientes no se pide ruta.
 * - Mientras llega una ruta nueva del mismo viaje se conserva la anterior
 *   (`isRouteProvisional`).
 * - `route.totalDuration`/`legDurations` (segundos): el backend NO expone ETA
 *   (`ViajeEstadoDTO`, `SHG-BE-015`) — el panel de detalle (`SHG-FE-014`) usa
 *   estos valores para calcular la hora estimada de llegada.
 *
 * @param {number|string|null} viajeId
 * @param {[number, number]|null} [posicionActual] `[lng, lat]`
 */
export const useGetRoute = (viajeId, posicionActual) => {
  const queryClient = useQueryClient();
  const viajeQuery = useQuery({
    queryKey: ['viaje', viajeId],
    queryFn: () => viajeApi.getById(viajeId),
    enabled: !!viajeId,
  });

  const { progreso, isFetching: isFetchingProgreso, isError: isErrorProgreso } =
    useViajeProgreso(viajeId);

  const paradas = useMemo(
    () => ordenarParadas(viajeQuery.data?.recorridos),
    [viajeQuery.data],
  );

  // El progreso se refresca solo; el viaje (estado de cada parada) no: al
  // cambiar las entregas hay que volver a pedirlo.
  const entregadas = progreso?.paradasEntregadas;
  const entregasRef = useRef(null);
  useEffect(() => {
    if (entregadas == null) return;
    const previo = entregasRef.current;
    entregasRef.current = { viajeId, entregadas };
    if (previo?.viajeId === viajeId && previo.entregadas !== entregadas) {
      queryClient.invalidateQueries(
        { queryKey: ['viaje', viajeId], exact: true },
        { cancelRefetch: false },
      );
    }
  }, [viajeId, entregadas, queryClient]);

  const waypoints = useMemo(() => {
    const pendientes = paradas
      .filter((parada) => !esEstadoTerminal('recorrido', parada.estado))
      .map((parada) => parada.coords)
      .filter(Boolean);
    const origen = viajeQuery.data?.sucursal?.puntoEntrega;
    const inicio =
      posicionActual ??
      (origen?.latitud != null && origen?.longitud != null
        ? [origen.longitud, origen.latitud]
        : null);

    if (!inicio || pendientes.length === 0) return null;
    return [inicio, ...pendientes];
  }, [paradas, posicionActual, viajeQuery.data]);

  const routeQuery = useQuery({
    queryKey: ['route', viajeId, waypoints],
    queryFn: () => fetchMapboxDirections(waypoints, { profile: 'driving-traffic' }),
    enabled: !!waypoints,
    placeholderData: (anterior, consultaAnterior) =>
      consultaAnterior?.queryKey[1] === viajeId ? anterior : undefined,
  });

  return {
    viaje: viajeQuery.data,
    paradas,
    progreso,
    // Sin `waypoints` la consulta queda deshabilitada pero el placeholder sigue.
    route: waypoints ? routeQuery.data : undefined,
    isRouteProvisional: routeQuery.isPlaceholderData,
    isFetching: viajeQuery.isFetching || routeQuery.isFetching || isFetchingProgreso,
    isError: viajeQuery.isError || routeQuery.isError || isErrorProgreso,
  };
};
