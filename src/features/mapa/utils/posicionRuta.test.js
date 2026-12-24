import { describe, expect, it } from 'vitest';

import { actualizarAnclas } from './posicionRuta';

const viaje = (currentLocation, segundos) => ({
  id: 1,
  currentLocation,
  ultimaActualizacion: new Date(Date.UTC(2026, 0, 1, 0, 0, segundos)).toISOString(),
});

describe('actualizarAnclas (FE-03)', () => {
  const inicial = actualizarAnclas({}, [viaje([-64, -31], 0)]);

  it('toma la primera ubicación conocida', () => {
    expect(inicial[1].posicion).toEqual([-64, -31]);
  });

  it('no cambia si se movió menos de 200 m, aunque pase el tiempo', () => {
    expect(actualizarAnclas(inicial, [viaje([-64.001, -31], 600)])).toBe(inicial);
  });

  it('no cambia antes del minuto, aunque esté lejos', () => {
    expect(actualizarAnclas(inicial, [viaje([-64.01, -31], 59)])).toBe(inicial);
  });

  it('cambia si se alejó y pasó un minuto', () => {
    expect(actualizarAnclas(inicial, [viaje([-64.01, -31], 60)])[1].posicion).toEqual([-64.01, -31]);
  });

  it('sin ubicación no hay ancla', () => {
    const vacias = {};
    expect(actualizarAnclas(vacias, [viaje(null, 0)])).toBe(vacias);
  });
});
