import { act, render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { map, mapRef } = vi.hoisted(() => {
  const spies = { flyTo: vi.fn(), fitBounds: vi.fn() };
  return { map: spies, mapRef: { current: spies } };
});

vi.mock('react-map-gl/mapbox', () => ({
  Layer: () => null,
  Source: ({ id, data, children }) => (
    <div data-testid={id ? 'historial' : 'ruta'} data-coords={JSON.stringify(data.coordinates ?? null)}>
      {children}
    </div>
  ),
  Marker: ({ longitude, latitude, anchor, children }) => (
    <div data-testid={`marker-${anchor}`} data-pos={JSON.stringify([longitude, latitude])}>
      {children}
    </div>
  ),
  Popup: ({ children }) => <div>{children}</div>,
  useMap: () => mapRef,
}));
vi.mock('mapbox-gl', () => ({ LngLatBounds: class { extend() {} } }));

const api = vi.hoisted(() => ({
  getAll: vi.fn(),
  getById: vi.fn(),
  getUltimaUbicacion: vi.fn(),
  getHistorial: vi.fn(),
  getEstadoViaje: vi.fn(),
  directions: vi.fn(),
}));
vi.mock('@api/viaje.api', () => ({ viajeApi: { getAll: api.getAll, getById: api.getById } }));
vi.mock('@api/tracking.api', () => ({
  trackingApi: {
    getStreamUrl: () => 'http://test/stream',
    getUltimaUbicacion: api.getUltimaUbicacion,
    getHistorial: api.getHistorial,
    getEstadoViaje: api.getEstadoViaje,
  },
}));
vi.mock('@utils/mapboxDirections', () => ({ fetchMapboxDirections: api.directions }));

import SelectedViajeProvider from './providers/selectedViaje';
import TrackingProvider from './providers/tracking';
import { useSelectedViaje } from './contexts/selectedViaje';
import MapRoute from './components/MapRoute';
import MapListadoViajes from './components/MapListadoViajes';

let emitter;
class MockEventSource {
  constructor() {
    this.listeners = {};
    emitter = this;
  }
  addEventListener(type, cb) {
    this.listeners[type] = cb;
  }
  close() {}
}
const emit = (type, data) => act(() => emitter.listeners[type]({ data: JSON.stringify(data) }));

const PARADA_1 = [-64.1, -31.4];
const PARADA_2 = [-64.2, -31.5];
const PARADA_3 = [-64.3, -31.6];
const POSICION = [-64.15, -31.45];

const recorrido = (id, [longitud, latitud], estado) => ({
  id,
  orden: id,
  estado,
  puntoEntrega: { latitud, longitud },
});
const detalle = (id, ...estados) => ({
  id,
  sucursal: { nombre: 'Centro', puntoEntrega: { latitud: -31.3, longitud: -64 } },
  recorridos: [PARADA_1, PARADA_2, PARADA_3].map((c, i) => recorrido(i + 1, c, estados[i])),
});
const ubicacion = ([longitud, latitud], segundos, viajeId = 1) => ({
  viajeId,
  longitud,
  latitud,
  timestamp: new Date(Date.UTC(2026, 11, 24, 12, 0, segundos)).toISOString(),
});
const ruta = (waypoints) => ({
  geometry: { type: 'LineString', coordinates: waypoints },
  totalDistance: 1,
  totalDuration: 1,
  legDistances: [],
  legDurations: [],
  waypoints,
});

let select;
const Selector = () => {
  select = useSelectedViaje().setSelectedViajeId;
  return null;
};

let queryClient;
const renderMapa = () => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <SelectedViajeProvider>
          <TrackingProvider>
            <Selector />
            <MapListadoViajes />
            <MapRoute />
          </TrackingProvider>
        </SelectedViajeProvider>
      </MantineProvider>
    </QueryClientProvider>,
  );
};

const camion = () => JSON.parse(screen.getByTestId('marker-bottom').dataset.pos);
const trazoRuta = () => JSON.parse(screen.getByTestId('ruta').dataset.coords);
const seleccionar = async (id = 1) => {
  await screen.findByText('AAA111');
  await waitFor(() => expect(api.getUltimaUbicacion).toHaveBeenCalled());
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  act(() => select(id));
};

describe('Mapa en vivo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.EventSource = MockEventSource;
    api.getAll.mockResolvedValue([
      { id: 1, vehiculo: { patente: 'AAA111' } },
      { id: 2, vehiculo: { patente: 'BBB222' } },
    ]);
    api.getById.mockImplementation(async (id) =>
      detalle(id, 'finalizado', 'planificado', 'planificado'),
    );
    api.getUltimaUbicacion.mockImplementation(async (id) => ubicacion(POSICION, 0, id));
    api.getHistorial.mockResolvedValue([]);
    api.getEstadoViaje.mockResolvedValue({ paradasEntregadas: 1, paradasTotales: 3 });
    api.directions.mockImplementation(async (waypoints) => ruta(waypoints));
  });

  it('con una parada entregada, el camión va en la ubicación actual y la ruta sólo por lo pendiente (FE-02)', async () => {
    renderMapa();
    await seleccionar();

    await waitFor(() => expect(screen.getByTestId('ruta')).toBeInTheDocument());
    expect(trazoRuta()).toEqual([POSICION, PARADA_2, PARADA_3]);
    expect(api.directions).toHaveBeenLastCalledWith([POSICION, PARADA_2, PARADA_3], {
      profile: 'driving-traffic',
    });
    expect(camion()).toEqual(POSICION);
  });

  it('al registrarse otra entrega vuelve a pedir el viaje y saca la parada de la ruta (FE-02)', async () => {
    renderMapa();
    await seleccionar();
    await waitFor(() => expect(screen.getByTestId('ruta')).toBeInTheDocument());

    api.getById.mockImplementation(async (id) =>
      detalle(id, 'finalizado', 'finalizado', 'planificado'),
    );
    api.getEstadoViaje.mockResolvedValue({ paradasEntregadas: 2, paradasTotales: 3 });
    await act(() => queryClient.invalidateQueries({ queryKey: ['viaje-progreso'] }));

    await waitFor(() => expect(trazoRuta()).toEqual([POSICION, PARADA_3]));
    expect(camion()).toEqual(POSICION);
  });

  it('con todas las paradas entregadas no pide ruta y el camión sigue visible (FE-02)', async () => {
    api.getById.mockImplementation(async (id) =>
      detalle(id, 'finalizado', 'finalizado', 'finalizado_con_problemas'),
    );
    api.getEstadoViaje.mockResolvedValue({ paradasEntregadas: 3, paradasTotales: 3 });
    renderMapa();
    await seleccionar();

    await waitFor(() => expect(screen.getAllByTestId('marker-center').length).toBeGreaterThan(0));
    expect(camion()).toEqual(POSICION);
    expect(api.directions).not.toHaveBeenCalled();
    expect(screen.queryByTestId('ruta')).toBeNull();
  });

  const SIN_UBICACION = new Error('404');
  const ORIGEN = [-64, -31.3];

  it('un ping de un viaje no le pasa su ubicación a otro que no tiene (FE-21)', async () => {
    api.getUltimaUbicacion.mockImplementation(async (id) => {
      if (id === 2) throw SIN_UBICACION;
      return ubicacion(POSICION, 0, id);
    });
    api.getById.mockImplementation(async (id) =>
      detalle(id, 'planificado', 'planificado', 'planificado'),
    );
    api.getEstadoViaje.mockResolvedValue({ paradasEntregadas: 0, paradasTotales: 3 });
    renderMapa();
    await seleccionar(2);
    await waitFor(() => expect(screen.getByTestId('ruta')).toBeInTheDocument());
    expect(camion()).toEqual(ORIGEN);

    emit('location-update', ubicacion([-64.16, -31.46], 90));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

    expect(camion()).toEqual(ORIGEN);
    expect(api.directions).toHaveBeenCalledTimes(1);
  });

  it('con_problemas sin GPS y con una parada entregada no dibuja el camión en el origen (FE-02)', async () => {
    api.getUltimaUbicacion.mockRejectedValue(SIN_UBICACION);
    api.getEstadoViaje.mockRejectedValue(new Error('409'));
    renderMapa();
    await seleccionar();

    await waitFor(() => expect(screen.getByTestId('ruta')).toBeInTheDocument());
    expect(trazoRuta()).toEqual([ORIGEN, PARADA_2, PARADA_3]);
    expect(screen.queryByTestId('marker-bottom')).toBeNull();
  });

  it('dos pings cercanos: un solo pedido de ruta y un solo encuadre (FE-03)', async () => {
    renderMapa();
    await seleccionar();
    await waitFor(() => expect(map.fitBounds).toHaveBeenCalledTimes(1));

    const cerca = [-64.1501, -31.4501];
    emit('location-update', ubicacion(cerca, 20));
    emit('location-update', ubicacion(cerca, 90));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

    expect(camion()).toEqual(cerca);
    expect(api.directions).toHaveBeenCalledTimes(1);
    expect(map.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('lejos y pasado un minuto pide otra ruta, conservando la anterior y sin mover la cámara (FE-03)', async () => {
    renderMapa();
    await seleccionar();
    await waitFor(() => expect(map.fitBounds).toHaveBeenCalledTimes(1));

    let responder;
    api.directions.mockImplementation(
      (waypoints) => new Promise((resolve) => (responder = () => resolve(ruta(waypoints)))),
    );
    const lejos = [-64.16, -31.46];
    emit('location-update', ubicacion(lejos, 30));
    expect(api.directions).toHaveBeenCalledTimes(1);

    emit('location-update', ubicacion(lejos, 75));
    await waitFor(() => expect(api.directions).toHaveBeenCalledTimes(2));
    expect(trazoRuta()).toEqual([POSICION, PARADA_2, PARADA_3]);

    await act(async () => responder());
    await waitFor(() => expect(trazoRuta()).toEqual([lejos, PARADA_2, PARADA_3]));
    expect(map.fitBounds).toHaveBeenCalledTimes(1);
  });

  it('al cambiar de viaje no muestra la ruta del anterior y encuadra la del nuevo (FE-03)', async () => {
    renderMapa();
    await seleccionar();
    await waitFor(() => expect(map.fitBounds).toHaveBeenCalledTimes(1));

    let responder;
    api.directions.mockImplementation(
      (waypoints) => new Promise((resolve) => (responder = () => resolve(ruta(waypoints)))),
    );
    act(() => select(2));
    await waitFor(() => expect(api.directions).toHaveBeenCalledTimes(2));
    expect(screen.queryByTestId('ruta')).toBeNull();

    await act(async () => responder());
    await waitFor(() => expect(map.fitBounds).toHaveBeenCalledTimes(2));
  });

  it('al llegar "viaje-iniciado" la lista anterior sigue visible mientras se actualiza (FE-21)', async () => {
    renderMapa();
    await screen.findByText('AAA111');

    api.getAll.mockReturnValue(new Promise(() => {}));
    emit('viaje-iniciado', {});

    await waitFor(() => expect(api.getAll).toHaveBeenCalledTimes(2));
    expect(screen.getByText('AAA111')).toBeInTheDocument();
    expect(screen.getByText('BBB222')).toBeInTheDocument();
  });
});
