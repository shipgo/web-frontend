import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notifications } from '@mantine/notifications';

const autofill = vi.hoisted(() => ({
  suggest: vi.fn(),
  retrieve: vi.fn(),
}));

vi.mock('@mapbox/search-js-react', () => ({
  useAddressAutofillCore: () => autofill,
}));

vi.mock('@mantine/notifications', () => ({
  notifications: { show: vi.fn() },
}));

// Sin debounce: la búsqueda corre en el mismo tick que el cambio de texto.
vi.mock('@mantine/hooks', () => ({
  useDebouncedCallback: (fn) => fn,
}));

import { useAddressAutofill } from './useAddressAutofill';

const SUGERENCIA = {
  mapbox_id: 'mb-1',
  full_address: 'Av. Colón 1234, Córdoba, Argentina',
  address_line1: 'Av. Colón 1234',
  address_level1: 'Córdoba',
  address_level2: 'Córdoba',
};

describe('useAddressAutofill (FE-19: aviso si Mapbox falla)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('si suggest rechaza, vacía las sugerencias, avisa y no deja el error sin capturar', async () => {
    autofill.suggest.mockRejectedValue(new Error('Mapbox caído'));
    const onSelect = vi.fn();
    const { result } = renderHook(() => useAddressAutofill({ onSelect }));

    await act(async () => {
      result.current.handleChange('Av. Colón');
    });

    await waitFor(() => expect(result.current.loadingInput).toBe(false));
    expect(result.current.autocompleteData).toEqual([]);
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'autofill-busqueda-error', title: 'No se pudo buscar la dirección', color: 'red' }),
    );
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('si retrieve no devuelve resultados, avisa, no llama onSelect y libera el estado de carga', async () => {
    autofill.suggest.mockResolvedValue({ suggestions: [SUGERENCIA] });
    autofill.retrieve.mockResolvedValue({ features: [] });
    const onSelect = vi.fn();
    const { result } = renderHook(() => useAddressAutofill({ onSelect }));

    await act(async () => {
      result.current.handleChange('Av. Colón');
    });
    await waitFor(() => expect(result.current.autocompleteData).toHaveLength(1));

    await act(async () => {
      await result.current.handleSelect('mb-1');
    });

    expect(onSelect).not.toHaveBeenCalled();
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'autofill-ubicacion-error', title: 'No se pudo ubicar la dirección', color: 'red' }),
    );
    expect(result.current.loadingMap).toBe(false);
    expect(result.current.selectedId).toBeNull();
  });

  it('si retrieve devuelve la dirección, llama onSelect con las coordenadas y no avisa', async () => {
    autofill.suggest.mockResolvedValue({ suggestions: [SUGERENCIA] });
    autofill.retrieve.mockResolvedValue({
      features: [{ geometry: { coordinates: [-64.18, -31.4] } }],
    });
    const onSelect = vi.fn();
    const { result } = renderHook(() => useAddressAutofill({ onSelect }));

    await act(async () => {
      result.current.handleChange('Av. Colón');
    });
    await waitFor(() => expect(result.current.autocompleteData).toHaveLength(1));

    await act(async () => {
      await result.current.handleSelect('mb-1');
    });

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        addressLine1: 'Av. Colón 1234',
        coordenadas: { lat: -31.4, lng: -64.18 },
      }),
    );
    expect(notifications.show).not.toHaveBeenCalled();
  });
});
