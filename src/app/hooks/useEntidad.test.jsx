import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppShell, MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigate = vi.fn();
const get = vi.fn();
const put = vi.fn();

vi.mock("wouter", async () => ({
  ...(await vi.importActual("wouter")),
  useParams: () => ({ id: "7" }),
  useLocation: () => ["/", navigate],
}));

vi.mock("@config/restclient", () => ({ restclient: { get: (...args) => get(...args), put: (...args) => put(...args) } }));

import EditarMarca from "@features/catalogoVehiculos/EditarMarca";
import EditarModelo from "@features/catalogoVehiculos/EditarModelo";
import EditarEnvio from "@features/envios/pages/EditarEnvio";
import EtiquetaEnvio from "@features/envios/pages/EtiquetaEnvio";
import EditarMantenimiento from "@features/mantenimientos/EditarMantenimiento";
import DetalleSucursal from "@features/sucursales/DetalleSucursal";
import EditarSucursal from "@features/sucursales/EditarSucursal";
import EditarVehiculo from "@features/vehiculos/EditarVehiculo";
import EditarViaje from "@features/viajes/pages/EditarViaje";

const errorHttp = (status) => Object.assign(new Error("falló"), { response: { status } });

const renderPantalla = (Pantalla) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { client, ...montar(Pantalla, client) };
};

const montar = (Pantalla, client) =>
  render(
    <QueryClientProvider client={client}>
      <MantineProvider>
        <AppShell>
          <Pantalla />
        </AppShell>
      </MantineProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  navigate.mockClear();
  get.mockReset();
});

describe("FE-30: id inexistente", () => {
  it.each([
    ["EditarEnvio", EditarEnvio, "Envío no encontrado"],
    ["EtiquetaEnvio", EtiquetaEnvio, "Envío no encontrado"],
    ["EditarViaje", EditarViaje, "Viaje no encontrado"],
    ["DetalleSucursal", DetalleSucursal, "Sucursal no encontrada"],
    ["EditarSucursal", EditarSucursal, "Sucursal no encontrada"],
    ["EditarMarca", EditarMarca, "Marca no encontrada"],
    ["EditarModelo", EditarModelo, "Modelo no encontrado"],
    ["EditarVehiculo", EditarVehiculo, "Vehículo no encontrado"],
    ["EditarMantenimiento", EditarMantenimiento, "Mantenimiento no encontrado"],
  ])("%s muestra 'no encontrado' sin salir de la pantalla", async (_nombre, Pantalla, titulo) => {
    get.mockRejectedValue(errorHttp(404));
    renderPantalla(Pantalla);

    expect(await screen.findByText(titulo)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /reintentar|editar|guardar/i })).not.toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe("FE-30: error de carga y relectura", () => {
  it("un error que no es 404 ofrece 'Reintentar' y carga el formulario", async () => {
    const user = userEvent.setup();
    get.mockRejectedValueOnce(errorHttp(500)).mockResolvedValue({ data: { id: 7, nombre: "Iveco" } });
    renderPantalla(EditarMarca);

    expect(await screen.findByText("No se pudo cargar la marca")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByDisplayValue("Iveco")).toBeInTheDocument();
  });

  it("una relectura no pisa lo que escribió el usuario", async () => {
    const user = userEvent.setup();
    get.mockResolvedValue({ data: { id: 7, nombre: "Iveco" } });
    const { client } = renderPantalla(EditarMarca);
    const nombre = await screen.findByDisplayValue("Iveco");
    await user.clear(nombre);
    await user.type(nombre, "Scania");

    get.mockResolvedValue({ data: { id: 7, nombre: "Volvo" } });
    await act(() => client.invalidateQueries());

    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    expect(nombre).toHaveValue("Scania");
  });

  it.each([404, 500])("con el formulario cargado, una relectura que falla (%i) no lo desmonta", async (status) => {
    const user = userEvent.setup();
    get.mockResolvedValue({ data: { id: 7, nombre: "Iveco" } });
    const { client } = renderPantalla(EditarMarca);
    const nombre = await screen.findByDisplayValue("Iveco");
    await user.clear(nombre);
    await user.type(nombre, "Scania");

    get.mockRejectedValue(errorHttp(status));
    await act(() => client.invalidateQueries());

    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    expect(nombre).toBeInTheDocument();
    expect(nombre).toHaveValue("Scania");
    expect(screen.queryByText(/no encontrada|no se pudo cargar/i)).not.toBeInTheDocument();
  });

  it("guardar, reabrir y ver lo guardado: no queda caché al salir (gcTime: 0)", async () => {
    const user = userEvent.setup();
    let guardado = "Iveco";
    get.mockImplementation(async () => ({ data: { id: 7, nombre: guardado } }));
    put.mockImplementation(async (_url, body) => {
      guardado = body.nombre;
      return { data: {} };
    });
    const { client, unmount } = renderPantalla(EditarMarca);
    const nombre = await screen.findByDisplayValue("Iveco");
    await user.clear(nombre);
    await user.type(nombre, "Scania");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(navigate).toHaveBeenCalled());
    unmount();
    // La caché se descarta en el siguiente ciclo, como al pasar por el listado.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

    montar(EditarMarca, client);

    expect(await screen.findByDisplayValue("Scania")).toBeInTheDocument();
  });
});
