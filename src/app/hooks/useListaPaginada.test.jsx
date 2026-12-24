import { describe, it, expect, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useListaPaginada } from './useListaPaginada';

const wrapper = ({ children }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

const initialFilters = { patente: { label: 'patente', values: 'AB123CD' } };

describe('useListaPaginada', () => {
  it('pide la página 0-indexed con los filtros aplanados y exporta con los mismos filtros', async () => {
    const api = { get: vi.fn().mockResolvedValue({ content: [{ id: 1 }], totalElements: 25, totalPages: 3 }) };

    const { result } = renderHook(
      () => useListaPaginada({ queryKey: 'cosas', api, pageLimit: 10, initialFilters }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.data.total).toBe(25));
    expect(result.current.data).toEqual({ total: 25, results: [{ id: 1 }], totalPages: 3 });
    expect(api.get).toHaveBeenCalledWith({ page: 0, size: 10, patente: 'AB123CD' });

    act(() => result.current.setPage(3));
    await waitFor(() => expect(api.get).toHaveBeenCalledWith({ page: 2, size: 10, patente: 'AB123CD' }));

    await expect(result.current.fetchExportRows(500)).resolves.toEqual({ rows: [{ id: 1 }], total: 25 });
    expect(api.get).toHaveBeenLastCalledWith({ patente: 'AB123CD', page: 0, size: 500 });
  });
});
