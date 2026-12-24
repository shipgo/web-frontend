import { useEffect } from 'react';
import { useMap } from 'react-map-gl/mapbox';
import { LngLatBounds } from 'mapbox-gl';

/**
 * Encuadra la cámara sobre `puntos` (`[[lng, lat], ...]`).
 *
 * `initialViewState` de react-map-gl sólo se aplica al montar el `<Map>`, y
 * las paradas, la ruta o el recorrido GPS suelen llegar después: sin esto la
 * cámara no se movería para mostrarlos. Sólo reencuadra cuando cambia la
 * cantidad de puntos, para no mover la cámara en cada render.
 */
const MapAutoFit = ({ puntos }) => {
  const { current: map } = useMap();

  useEffect(() => {
    if (!map || puntos.length === 0) return;
    if (puntos.length === 1) {
      map.flyTo({ center: puntos[0], zoom: 13, duration: 1000 });
      return;
    }
    const bounds = new LngLatBounds();
    puntos.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, { padding: 60, duration: 1000 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, puntos.length]);

  return null;
};

export default MapAutoFit;
