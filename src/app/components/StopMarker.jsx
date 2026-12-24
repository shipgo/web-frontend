import { Tooltip } from '@mantine/core';
import { Marker } from 'react-map-gl/mapbox';

/** Marcador numerado de una parada en los mini-mapas (`coords`: `[lng, lat]`). */
const StopMarker = ({ coords, label, tooltip, size = 24 }) => (
  <Marker longitude={coords[0]} latitude={coords[1]} anchor="center">
    <Tooltip label={tooltip} withArrow>
      <div
        style={{
          width: size,
          height: size,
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
        {label}
      </div>
    </Tooltip>
  </Marker>
);

export default StopMarker;
