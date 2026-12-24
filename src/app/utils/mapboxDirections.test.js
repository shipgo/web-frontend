import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchMapboxDirections } from './mapboxDirections';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const PUNTOS = [
  [-64.1, -31.4],
  [-64.2, -31.5],
];

describe('fetchMapboxDirections (FE-31)', () => {
  beforeEach(() => {
    axios.get.mockReset().mockResolvedValue({
      data: {
        routes: [{ geometry: {}, distance: 10, duration: 20, legs: [{ distance: 10, duration: 20 }] }],
        waypoints: [{ location: PUNTOS[0] }, { location: PUNTOS[1] }],
      },
    });
  });

  it('usa el perfil sin tráfico por defecto', async () => {
    await fetchMapboxDirections(PUNTOS);
    expect(axios.get.mock.calls[0][0]).toContain('/mapbox/driving/-64.1,-31.4;-64.2,-31.5');
  });

  it('acepta el perfil con tráfico y devuelve los puntos ajustados a la calle', async () => {
    const ruta = await fetchMapboxDirections(PUNTOS, { profile: 'driving-traffic' });
    expect(axios.get.mock.calls[0][0]).toContain('/mapbox/driving-traffic/');
    expect(ruta.waypoints).toEqual(PUNTOS);
    expect(ruta.legDurations).toEqual([20]);
  });
});
