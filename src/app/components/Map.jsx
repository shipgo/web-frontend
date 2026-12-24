import { useComputedColorScheme } from "@mantine/core";

import Mapbox, {
  FullscreenControl,
  NavigationControl,
} from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

import { DEFAULT_CENTER, MAPBOX_TOKEN, MAP_STYLES } from "@constants/map";

const Map = ({ children, initialViewState }) => {
  const colorScheme = useComputedColorScheme("light");

  return (
    <Mapbox
      initialViewState={initialViewState ?? {
        zoom: 13,
        latitude: DEFAULT_CENTER.lat,
        longitude: DEFAULT_CENTER.lng,
      }}
      mapStyle={MAP_STYLES[colorScheme]}
      mapboxAccessToken={MAPBOX_TOKEN}
    >
      {children}
      <FullscreenControl position="bottom-right" />
      <NavigationControl showCompass={false} position="bottom-right" />
    </Mapbox>
  );
};

export default Map;
