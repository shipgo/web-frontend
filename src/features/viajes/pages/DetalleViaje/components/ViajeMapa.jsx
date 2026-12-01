import { useEffect, useMemo } from 'react';
import { Card, Stack, Text, ThemeIcon, Title, Tooltip } from '@mantine/core';
import { IconMap, IconMapPinOff, IconTruck } from '@tabler/icons-react';
import { Layer, Marker, Source, useMap } from 'react-map-gl/mapbox';
import { LngLatBounds } from 'mapbox-gl';

import DetailSections from '@components/DetailSections';
import Map from '@components/Map';
import { useIsMobile } from '@hooks/useIsMobile';
import { puntosDeHistorial } from '@utils/trackGps';

/** Coordenadas de la parada de un recorrido (`puntoEntrega` o `sucursalDestino`, XOR). */
const coordsDeRecorrido = (recorrido) => {
  const punto = recorrido.puntoEntrega ?? recorrido.sucursalDestino?.puntoEntrega;
  if (!punto || punto.latitud == null || punto.longitud == null) return null;
  return { lat: punto.latitud, lng: punto.longitud };
};

const StopMarker = ({ orden, coords }) => (
  <Marker longitude={coords.lng} latitude={coords.lat} anchor="center">
    <Tooltip label={`Parada #${orden ?? ''}`} withArrow>
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: 'var(--mantine-color-blue-6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: 11,
          fontWeight: 700,
          border: '2px solid white',
          boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
        }}
      >
        {orden ?? '•'}
      </div>
    </Tooltip>
  </Marker>
);

// Mapbox GL exige un color real en `paint` (hex/rgb/expresión) — a diferencia
// del resto del árbol de React, NO acepta variables CSS (`var(--...)`) acá:
// pasarle una rompe `addLayer` con un `console.error` en cada render
// ("color expected, ... found") sin tirar la app abajo, pero deja el mapa sin
// la línea trazada (descubierto corriendo el harness E2E de SHG-QA-010).
// Mismo naranja que usa `@mantine/core` para `orange.6` en el tema por
// defecto (`MapRoute.jsx` hace lo mismo con hex fijos para sus capas).
const TRACK_LINE_LAYER = {
  id: 'viaje-track',
  type: 'line',
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: { 'line-width': 3, 'line-color': '#f76707', 'line-opacity': 0.85 },
};

/**
 * `initialViewState` de react-map-gl sólo se aplica al montar el `<Map>`: acá
 * `ubicacion`/`historial` llegan por queries que se habilitan recién después
 * de que el viaje resuelve (`useViajeDetalle`), es decir DESPUÉS de que este
 * mapa ya se montó — sin este efecto la cámara queda fija donde estaba
 * (sólo paradas, o el centro por defecto) y nunca sigue al camión/track.
 */
const MapAutoFit = ({ puntos }) => {
  const { current: map } = useMap();

  useEffect(() => {
    if (!map || puntos.length === 0) return;
    if (puntos.length === 1) {
      map.flyTo({ center: [puntos[0].lng, puntos[0].lat], zoom: 13, duration: 1000 });
      return;
    }
    const bounds = new LngLatBounds();
    puntos.forEach((p) => bounds.extend([p.lng, p.lat]));
    map.fitBounds(bounds, { padding: 60, duration: 1000 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, puntos.length]);

  return null;
};

/**
 * Mini-mapa del viaje: paradas de los recorridos + (si `estado === 'en_camino'`)
 * el recorrido GPS trazado hasta ahora (`historial`, `SHG-QA-010`) y la última
 * ubicación conocida vía tracking. Si no hay GPS o el viaje no está en camino,
 * se muestra igual con sólo las paradas.
 */
const ViajeMapa = ({ recorridos = [], estado, ubicacion, historial = [] }) => {
  const isMobile = useIsMobile();
  const paradas = useMemo(
    () =>
      [...recorridos]
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
        .map((recorrido) => ({ orden: recorrido.orden, coords: coordsDeRecorrido(recorrido) }))
        .filter((p) => p.coords),
    [recorridos],
  );

  const trackPuntos = useMemo(() => puntosDeHistorial(historial), [historial]);

  const trackGeoJson = useMemo(() => {
    if (trackPuntos.length < 2) return null;
    return {
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: trackPuntos.map((p) => [p.lng, p.lat]) },
    };
  }, [trackPuntos]);

  const truckCoords =
    estado === 'en_camino' && ubicacion?.latitud != null && ubicacion?.longitud != null
      ? { lat: ubicacion.latitud, lng: ubicacion.longitud }
      : null;

  // Sin `estado === 'en_camino'` como condición: un viaje `planificado` (o
  // cualquier otro estado sin tracking todavía) también debe mostrar el
  // aviso en vez de un mapa mudo con sólo las paradas (SHG-QA-010, caso 4).
  const sinUbicaciones = !truckCoords && trackPuntos.length === 0;

  const puntos = [...paradas.map((p) => p.coords), ...trackPuntos, ...(truckCoords ? [truckCoords] : [])];
  const initialViewState = puntos.length
    ? {
        latitude: puntos.reduce((sum, p) => sum + p.lat, 0) / puntos.length,
        longitude: puntos.reduce((sum, p) => sum + p.lng, 0) / puntos.length,
        zoom: 11,
      }
    : undefined;

  const mapa = (
    <div style={{ height: isMobile ? 280 : 350 }} data-testid="viaje-mapa-track" data-track-puntos={trackPuntos.length}>
      <Map initialViewState={initialViewState}>
        <MapAutoFit puntos={puntos} />
        {trackGeoJson && (
          <Source type="geojson" data={trackGeoJson}>
            <Layer {...TRACK_LINE_LAYER} />
          </Source>
        )}
        {paradas.map((parada, index) => (
          <StopMarker key={index} orden={parada.orden} coords={parada.coords} />
        ))}
        {truckCoords && (
          <Marker longitude={truckCoords.lng} latitude={truckCoords.lat} anchor="bottom">
            <Tooltip label="Última ubicación conocida" withArrow>
              <ThemeIcon color="orange" size="lg" radius="xl">
                <IconTruck size={18} />
              </ThemeIcon>
            </Tooltip>
          </Marker>
        )}
      </Map>
    </div>
  );

  const aviso = sinUbicaciones && (
    <Text size="xs" c="dimmed" p={isMobile ? 'sm' : undefined}>
      <IconMapPinOff size={12} style={{ verticalAlign: 'middle' }} /> Sin ubicaciones GPS disponibles por
      el momento.
    </Text>
  );

  if (!isMobile) {
    return (
      <DetailSections
        sections={[
          {
            value: 'mapa',
            title: 'Mapa del viaje',
            subtitle: 'Paradas y recorrido GPS',
            icon: <IconMap size={24} />,
            children: (
              <>
                {mapa}
                {aviso}
              </>
            ),
          },
        ]}
      />
    );
  }

  // Mobile: el mapa va a todo el ancho de la tarjeta.
  return (
    <Card p={0} style={{ overflow: 'hidden' }}>
      <Stack gap={0}>
        <Title order={4} p="md" pb="xs">
          Mapa del viaje
        </Title>
        {mapa}
        {aviso}
      </Stack>
    </Card>
  );
};

export default ViajeMapa;
