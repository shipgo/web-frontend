import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';

import MapListadoViajes from './MapListadoViajes';

const mockUseViajesConUbicacion = vi.fn();
const mockUseSelectedViaje = vi.fn();

vi.mock('../hooks/useViajesConUbicacion', () => ({
  useViajesConUbicacion: (...args) => mockUseViajesConUbicacion(...args),
}));

vi.mock('../contexts/selectedViaje', () => ({
  useSelectedViaje: (...args) => mockUseSelectedViaje(...args),
}));

const renderWithProviders = (ui) => render(<MantineProvider>{ui}</MantineProvider>);

const viajeBase = (overrides = {}) => ({
  id: 1,
  patente: 'AB123CD',
  choferNombre: 'Carlos Méndez',
  sucursalNombre: 'CABA',
  fechaHoraFinPlanificada: '2026-01-01T18:00:00',
  ultimaActualizacion: new Date().toISOString(),
  currentLocation: [-58.4, -34.6],
  chofer: { prefijo: '11', telefono: '34567890' },
  ...overrides,
});

describe('MapListadoViajes', () => {
  beforeEach(() => {
    mockUseViajesConUbicacion.mockReset();
    mockUseSelectedViaje.mockReset();
    mockUseSelectedViaje.mockReturnValue({
      selectedViajeId: null,
      setSelectedViajeId: vi.fn(),
      selectedSucursal: 'todas',
      setSelectedSucursal: vi.fn(),
    });
  });

  it('muestra estado y llegada con la misma derivación que el panel (SHG-FE-113)', () => {
    mockUseViajesConUbicacion.mockReturnValue({
      viajes: [
        viajeBase({
          fechaHoraFinPlanificada: '2026-01-20T15:00:00',
          ultimaActualizacion: null,
          currentLocation: null,
        }),
      ],
      isLoading: false,
    });

    renderWithProviders(<MapListadoViajes />);

    expect(screen.getByText('Sin señal')).toBeInTheDocument();
    expect(screen.getByText(/Llegada estimada: 20\/01\/2026 15:00/)).toBeInTheDocument();
  });

  it('renderiza los viajes reales devueltos por el hook (sin VIAJES_MOCK)', () => {
    mockUseViajesConUbicacion.mockReturnValue({
      viajes: [
        viajeBase(),
        viajeBase({ id: 2, patente: 'EF456GH', choferNombre: 'Laura Gómez', sucursalNombre: 'Rosario' }),
      ],
      isLoading: false,
    });

    renderWithProviders(<MapListadoViajes />);

    expect(screen.getByText('AB123CD')).toBeInTheDocument();
    expect(screen.getByText('Carlos Méndez')).toBeInTheDocument();
    expect(screen.getByText('EF456GH')).toBeInTheDocument();
  });

  it('filtra por patente o chofer con el buscador', async () => {
    mockUseViajesConUbicacion.mockReturnValue({
      viajes: [
        viajeBase(),
        viajeBase({ id: 2, patente: 'EF456GH', choferNombre: 'Laura Gómez', sucursalNombre: 'Rosario' }),
      ],
      isLoading: false,
    });

    renderWithProviders(<MapListadoViajes />);

    const user = userEvent.setup();
    await user.type(screen.getByPlaceholderText('Buscar por patente o chofer'), 'laura');

    expect(screen.queryByText('AB123CD')).not.toBeInTheDocument();
    expect(screen.getByText('EF456GH')).toBeInTheDocument();
  });

  it('el buscador ignora acentos: "mendez" encuentra a "Carlos Méndez" y "gomez" a "Laura Gómez" (SHG-FE-139)', async () => {
    mockUseViajesConUbicacion.mockReturnValue({
      viajes: [
        viajeBase(),
        viajeBase({ id: 2, patente: 'EF456GH', choferNombre: 'Laura Gómez', sucursalNombre: 'Rosario' }),
      ],
      isLoading: false,
    });

    renderWithProviders(<MapListadoViajes />);

    const user = userEvent.setup();
    const buscador = screen.getByPlaceholderText('Buscar por patente o chofer');

    await user.type(buscador, 'mendez');
    expect(screen.getByText('AB123CD')).toBeInTheDocument();
    expect(screen.queryByText('EF456GH')).not.toBeInTheDocument();

    await user.clear(buscador);
    await user.type(buscador, 'GÓMEZ');
    expect(screen.queryByText('AB123CD')).not.toBeInTheDocument();
    expect(screen.getByText('EF456GH')).toBeInTheDocument();
  });

  it('deriva las opciones de sucursal de los viajes reales', () => {
    mockUseViajesConUbicacion.mockReturnValue({
      viajes: [
        viajeBase({ sucursalNombre: 'CABA' }),
        viajeBase({ id: 2, sucursalNombre: 'Rosario' }),
      ],
      isLoading: false,
    });

    renderWithProviders(<MapListadoViajes />);

    const select = screen.getByPlaceholderText('Filtrar por sucursal');
    expect(select).toBeInTheDocument();
  });

  it('muestra el estado vacío cuando no hay viajes para los filtros', () => {
    mockUseViajesConUbicacion.mockReturnValue({ viajes: [], isLoading: false });

    renderWithProviders(<MapListadoViajes />);

    expect(screen.getByText('Sin viajes para los filtros seleccionados')).toBeInTheDocument();
  });
});

describe('MapListadoViajes — teclado y nombres (FE-38)', () => {
  const setSelectedViajeId = vi.fn();

  beforeEach(() => {
    setSelectedViajeId.mockReset();
    mockUseViajesConUbicacion.mockReturnValue({ viajes: [viajeBase()], isLoading: false });
    mockUseSelectedViaje.mockReturnValue({
      selectedViajeId: null,
      setSelectedViajeId,
      selectedSucursal: 'todas',
      setSelectedSucursal: vi.fn(),
    });
  });

  it('el filtro y el buscador tienen nombre accesible', () => {
    renderWithProviders(<MapListadoViajes />);

    expect(screen.getByRole('combobox', { name: 'Filtrar por sucursal' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Buscar por patente o chofer' })).toBeInTheDocument();
  });

  it('el viaje se elige con Enter o Espacio, y el click en la fila sigue eligiendo una vez', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MapListadoViajes />);
    const boton = screen.getByRole('button', { name: 'AB123CD' });

    boton.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(setSelectedViajeId.mock.calls).toEqual([[1], [1]]);

    setSelectedViajeId.mockClear();
    await user.click(screen.getByText('Carlos Méndez'));
    expect(setSelectedViajeId.mock.calls).toEqual([[1]]);
  });

  it('el botón de WhatsApp no elige el viaje', async () => {
    const user = userEvent.setup();
    window.open = vi.fn();
    renderWithProviders(<MapListadoViajes />);

    screen.getByRole('button', { name: /por WhatsApp/ }).focus();
    await user.keyboard('{Enter}');

    expect(window.open).toHaveBeenCalledTimes(1);
    expect(setSelectedViajeId).not.toHaveBeenCalled();
  });
});
