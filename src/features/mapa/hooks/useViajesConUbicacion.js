import { useTracking } from '../contexts/tracking';

/**
 * Viajes en curso con su última ubicación, ya calculados una sola vez por
 * `TrackingProvider` (ver `useCalculoViajesConUbicacion`).
 */
export const useViajesConUbicacion = () => {
  const { viajes, status, isLoading } = useTracking();
  return { viajes, status, isLoading };
};
