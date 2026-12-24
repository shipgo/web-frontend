import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useGetEnvios } from '@features/envios/pages/ListaEnvios/hooks/useGetEnvios';
import { useGetViajes } from '@features/viajes/pages/ListaViajes/hooks/useGetViajes';
import { useGetUsuarios } from '@features/usuarios/ListaUsuarios/hooks/useGetUsuarios';

const mockGet = vi.fn();

vi.mock('@api', () => ({ envioApi: { get: (...args) => mockGet(...args) } }));
vi.mock('@features/viajes/api/viajes.api', () => ({ viajeApi: { get: (...args) => mockGet(...args) } }));
vi.mock('@features/usuarios/api/usuarios.api', () => ({ usuarioApi: { get: (...args) => mockGet(...args) } }));
vi.mock('@contexts/operatingContext', () => ({
  useOperatingContext: () => ({ isSuperUser: false, activeSucursalId: null }),
}));

describe.each([
  ['envios', useGetEnvios, 'enviosQuery'],
  ['viajes', useGetViajes, 'viajesQuery'],
  ['usuarios', useGetUsuarios, 'usuariosQuery'],
])('refetch del listado de %s', (key, useHook, queryName) => {
  beforeEach(() => {
    mockGet.mockReset();
  });

  it('refresca sin vaciar la tabla ni descartar los detalles en caché', async () => {
    mockGet.mockResolvedValueOnce({ content: [{ id: 1 }], totalElements: 1 });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData([key, 'detalle', 1], { id: 1 });
    const wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    // `isFetching` se lee en el render para que TanStack Query lo siga.
    const { result } = renderHook(
      () => {
        const hook = useHook();
        void hook[queryName].isFetching;
        return hook;
      },
      { wrapper },
    );
    await waitFor(() => expect(result.current[queryName].data?.total).toBe(1));

    let resolver;
    mockGet.mockReturnValueOnce(new Promise((resolve) => (resolver = resolve)));
    act(() => {
      result.current.refetch();
    });

    await waitFor(() => expect(result.current[queryName].isFetching).toBe(true));
    expect(result.current[queryName].data.results).toEqual([{ id: 1 }]);
    expect(result.current[queryName].isPlaceholderData).toBe(false);
    expect(queryClient.getQueryData([key, 'detalle', 1])).toEqual({ id: 1 });

    await act(async () => resolver({ content: [{ id: 2 }], totalElements: 1 }));
    await waitFor(() => expect(result.current[queryName].data.results).toEqual([{ id: 2 }]));
  });
});
