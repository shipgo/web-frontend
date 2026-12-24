import { useMemo } from 'react';
import { Card, Stack, Text, ThemeIcon, Title, Tooltip } from '@mantine/core';
import { IconMap, IconMapPinOff, IconTruck } from '@tabler/icons-react';
import { Layer, Marker, Source } from 'react-map-gl/mapbox';

import DetailSections from '@components/DetailSections';
import Map from '@components/Map';
import MapAutoFit from '@components/MapAutoFit';
import StopMarker from '@components/StopMarker';
import { useIsMobile } from '@hooks/useIsMobile';
import { puntosDeHistorial } from '@utils/trackGps';
import { ESTADOS_VIAJE_CON_TRACKING } from '@domain/estados';
import { coordsDeRecorrido } from '@features/mapa/utils/recorridos';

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
 * Mini-mapa del viaje: paradas de los recorridos + (si el viaje tiene tracking, `ESTADOS_VIAJE_CON_TRACKING`)
 * el recorrido GPS trazado hasta ahora (`historial`, `SHG-QA-010`) y la última
 * ubicación conocida vía tracking. Si no hay GPS o el viaje no está despachado,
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
    ESTADOS_VIAJE_CON_TRACKING.includes(estado) && ubicacion?.latitud != null && ubicacion?.longitud != null
      ? { lat: ubicacion.latitud, lng: ubicacion.longitud }
      : null;

  // Sin el estado como condición: un viaje `planificado` (o
  // cualquier otro estado sin tracking todavía) también debe mostrar el
  // aviso en vez de un mapa mudo con sólo las paradas (SHG-QA-010, caso 4).
  const sinUbicaciones = !truckCoords && trackPuntos.length === 0;

  // `[lng, lat]`, como las paradas.
  const puntos = [
    ...paradas.map((p) => p.coords),
    ...[...trackPuntos, ...(truckCoords ? [truckCoords] : [])].map((p) => [p.lng, p.lat]),
  ];
  const initialViewState = puntos.length
    ? {
        latitude: puntos.reduce((sum, [, lat]) => sum + lat, 0) / puntos.length,
        longitude: puntos.reduce((sum, [lng]) => sum + lng, 0) / puntos.length,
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
          <StopMarker
            key={index}
            size={22}
            label={parada.orden ?? '•'}
            tooltip={`Parada #${parada.orden ?? ''}`}
            coords={parada.coords}
          />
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
