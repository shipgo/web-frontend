import { useMemo } from "react";
import { ThemeIcon, Tooltip } from "@mantine/core";
import { IconBuilding } from "@tabler/icons-react";
import { Layer, Marker, Source } from "react-map-gl/mapbox";

import { Map } from "@components";
import MapAutoFit from "@components/MapAutoFit";
import StopMarker from "@components/StopMarker";

// Mapbox GL exige un color real (hex/rgb) en `paint`, no una variable CSS —
// mismo hallazgo que documenta `DetalleViaje/components/ViajeMapa.jsx`.
const ROUTE_LAYER = {
  id: "ruta-sugerida",
  type: "line",
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-width": 4, "line-color": "#1c7ed6", "line-opacity": 0.85 },
};

/**
 * Mini-mapa de `SeccionResumen` (`SHG-FE-048`): un marcador numerado por cada
 * parada, EN EL ORDEN elegido (`SeccionEnvios/utils.moverParada`) + la
 * sucursal de origen (si se conoce) + la polilínea de la ruta sugerida una
 * vez calculada (`hooks/useRouteCalculation`, Mapbox Directions).
 */
const RutaMapa = ({ origenCoords, paradas = [], routeGeometry }) => {
  const puntos = useMemo(() => {
    const paradasCoords = paradas.map((parada) => parada.coords).filter(Boolean);

    // Calcular bbox de la ruta de forma eficiente (sin expandir array con cientos de puntos)
    let routeBbox = null;
    if (routeGeometry?.coordinates && routeGeometry.coordinates.length > 0) {
      routeBbox = routeGeometry.coordinates.reduce(
        (bbox, [lng, lat]) => ({
          minLng: Math.min(bbox.minLng, lng),
          minLat: Math.min(bbox.minLat, lat),
          maxLng: Math.max(bbox.maxLng, lng),
          maxLat: Math.max(bbox.maxLat, lat),
        }),
        {
          minLng: routeGeometry.coordinates[0][0],
          minLat: routeGeometry.coordinates[0][1],
          maxLng: routeGeometry.coordinates[0][0],
          maxLat: routeGeometry.coordinates[0][1],
        }
      );
    }

    return [
      ...(origenCoords ? [origenCoords] : []),
      ...paradasCoords,
      ...(routeBbox ? [[routeBbox.minLng, routeBbox.minLat], [routeBbox.maxLng, routeBbox.maxLat]] : []),
    ];
  }, [origenCoords, paradas, routeGeometry]);

  const initialViewState = useMemo(() => {
    if (puntos.length === 0) return undefined;

    return {
      longitude: puntos.reduce((sum, [lng]) => sum + lng, 0) / puntos.length,
      latitude: puntos.reduce((sum, [, lat]) => sum + lat, 0) / puntos.length,
      zoom: 11,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Map initialViewState={initialViewState}>
      <MapAutoFit puntos={puntos} />
      {origenCoords && (
        <Marker
          longitude={origenCoords[0]}
          latitude={origenCoords[1]}
          anchor="center"
        >
          <Tooltip label="Sucursal de origen" withArrow>
            <ThemeIcon color="dark" size="md" radius="xl" variant="filled">
              <IconBuilding size={14} />
            </ThemeIcon>
          </Tooltip>
        </Marker>
      )}

      {paradas.map((parada, index) =>
        parada.coords ? (
          <StopMarker
            key={`${parada.label}-${index}`}
            label={index + 1}
            tooltip={`Parada ${index + 1}`}
            coords={parada.coords}
          />
        ) : null,
      )}

      {routeGeometry && (
        <Source type="geojson" data={routeGeometry}>
          <Layer {...ROUTE_LAYER} />
        </Source>
      )}
    </Map>
  );
};

export default RutaMapa;
