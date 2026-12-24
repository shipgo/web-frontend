import { act, render } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigate = vi.fn();
const pedidos = [];

vi.mock("wouter", async () => ({
  ...(await vi.importActual("wouter")),
  useParams: () => ({ id: "7" }),
  useLocation: () => ["/", navigate],
}));

vi.mock("@config/restclient", () => ({
  restclient: {
    get: vi.fn(
      () =>
        new Promise((resolve, reject) => {
          pedidos.push({ resolve, reject });
        }),
    ),
  },
}));

import EditarMarca from "@features/catalogoVehiculos/EditarMarca";
import EditarModelo from "@features/catalogoVehiculos/EditarModelo";
import EditarMantenimiento from "@features/mantenimientos/EditarMantenimiento";
import DetalleSucursal from "@features/sucursales/DetalleSucursal";
import EditarSucursal from "@features/sucursales/EditarSucursal";
import EditarUsuario from "@features/usuarios/EditarUsuario";
import EditarVehiculo from "@features/vehiculos/EditarVehiculo";
import { TestQueryProvider } from "../../test/TestQueryProvider";

beforeEach(() => {
  navigate.mockClear();
  pedidos.length = 0;
});

describe("FE-18: carga inicial que falla después de salir de la pantalla", () => {
  it.each([
    ["EditarMarca", EditarMarca],
    ["EditarModelo", EditarModelo],
    ["EditarSucursal", EditarSucursal],
    ["DetalleSucursal", DetalleSucursal],
    ["EditarVehiculo", EditarVehiculo],
    ["EditarUsuario", EditarUsuario],
    ["EditarMantenimiento", EditarMantenimiento],
  ])("%s no navega ni avisa", async (_nombre, Pantalla) => {
    const aviso = vi.spyOn(notifications, "show");
    const { unmount } = render(
      <TestQueryProvider>
        <MantineProvider>
          <Pantalla />
        </MantineProvider>
      </TestQueryProvider>,
    );
    expect(pedidos.length).toBeGreaterThan(0);
    unmount();

    await act(async () => pedidos.forEach(({ reject }) => reject(new Error("sin red"))));

    expect(navigate).not.toHaveBeenCalled();
    expect(aviso).not.toHaveBeenCalled();
    aviso.mockRestore();
  });
});
