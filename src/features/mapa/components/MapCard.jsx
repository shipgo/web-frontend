import { Card, useComputedColorScheme } from '@mantine/core';

import 'mapbox-gl/dist/mapbox-gl.css';
import Map, { FullscreenControl, NavigationControl } from 'react-map-gl/mapbox';

import { DEFAULT_CENTER, MAPBOX_TOKEN, MAP_STYLES } from '@constants/map';

const MapCard = ({
  children,
  initialCenter = DEFAULT_CENTER,
  initialZoom = 13,
  onClick,
  showControls = true,
  ...rest
}) => {
  const colorScheme = useComputedColorScheme('light');

  return (
    <Card flex="1" p="0" {...rest}>
      <Map
        initialViewState={{
          longitude: initialCenter.lng,
          latitude: initialCenter.lat,
          zoom: initialZoom,
        }}
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle={MAP_STYLES[colorScheme]}
        style={{ width: '100%', height: '100%' }}
        onClick={onClick}
      >
        {children}
        {showControls && <FullscreenControl position="bottom-right" />}
        {showControls && <NavigationControl showCompass={false} position="bottom-right" />}
      </Map>
    </Card>
  );
};

export default MapCard;
