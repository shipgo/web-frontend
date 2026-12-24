import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@api", () => ({
  provinciaApi: { getAll: vi.fn() },
  localidadApi: { getByProvincia: vi.fn() },
  marcaApi: { getAll: vi.fn() },
  modeloApi: { getAll: vi.fn() },
  categoriaApi: { getAll: vi.fn() },
  sucursalApi: { getAll: vi.fn() },
}));

import { localidadApi, marcaApi, provinciaApi } from "@api";
import { catalogoKeys, invalidarSucursales, useLocalidades, useMarcas, useProvincias } from "./useCatalogos";

const crearCliente = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrapperDe = (client) =>
  function Wrapper({ children }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };

const diferida = () => {
  let resolve;
  const promise = new Promise((r) => {
    resolve = r;
  });
  return { promise, resolve };
};

beforeEach(() => vi.clearAllMocks());

describe("useCatalogos", () => {
  it("FE-29: dos formularios seguidos piden las provincias una sola vez", async () => {
    provinciaApi.getAll.mockResolvedValue([{ id: 2, nombre: "Córdoba" }]);
    const wrapper = wrapperDe(crearCliente());

    const primero = renderHook(() => useProvincias(), { wrapper });
    await waitFor(() => expect(primero.result.current.opciones).toEqual([{ value: "2", label: "Córdoba" }]));
    primero.unmount();

    const segundo = renderHook(() => useProvincias(), { wrapper });
    expect(segundo.result.current.opciones).toHaveLength(1);
    expect(segundo.result.current.isLoading).toBe(false);
    expect(provinciaApi.getAll).toHaveBeenCalledTimes(1);
  });

  it("FE-18: con las respuestas en orden invertido quedan las localidades de la última provincia", async () => {
    const pedidos = { 1: diferida(), 2: diferida() };
    localidadApi.getByProvincia.mockImplementation((id) => pedidos[id].promise);

    const { result, rerender } = renderHook(({ id }) => useLocalidades(id), {
      wrapper: wrapperDe(crearCliente()),
      initialProps: { id: "1" },
    });
    rerender({ id: "2" });

    await act(async () => pedidos[2].resolve([{ id: 20, nombre: "De la segunda" }]));
    await act(async () => pedidos[1].resolve([{ id: 10, nombre: "De la primera" }]));

    await waitFor(() => expect(result.current.opciones).toEqual([{ value: "20", label: "De la segunda" }]));
  });

  it("sin provincia no pide localidades", () => {
    const { result } = renderHook(() => useLocalidades(null), { wrapper: wrapperDe(crearCliente()) });
    expect(result.current.opciones).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(localidadApi.getByProvincia).not.toHaveBeenCalled();
  });

  it("FE-29: tras invalidar, una marca nueva aparece al abrir el formulario", async () => {
    marcaApi.getAll.mockResolvedValueOnce([{ id: 1, nombre: "Ford" }]).mockResolvedValue([
      { id: 1, nombre: "Ford" },
      { id: 2, nombre: "Scania" },
    ]);
    const client = crearCliente();
    const wrapper = wrapperDe(client);

    const primero = renderHook(() => useMarcas(), { wrapper });
    await waitFor(() => expect(primero.result.current.opciones).toHaveLength(1));
    primero.unmount();

    await act(() => client.invalidateQueries({ queryKey: catalogoKeys.marcas }));

    const segundo = renderHook(() => useMarcas(), { wrapper });
    await waitFor(() => expect(segundo.result.current.opciones).toHaveLength(2));
  });

  it("invalidar sucursales alcanza también a las de retiro", () => {
    const client = crearCliente();
    client.setQueryData(catalogoKeys.sucursales, []);
    client.setQueryData(catalogoKeys.sucursalesParaEntrega, []);

    invalidarSucursales(client);

    expect(client.getQueryState(catalogoKeys.sucursales).isInvalidated).toBe(true);
    expect(client.getQueryState(catalogoKeys.sucursalesParaEntrega).isInvalidated).toBe(true);
  });
});
