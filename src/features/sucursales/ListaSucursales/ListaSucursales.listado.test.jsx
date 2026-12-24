import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../test/renderWithProviders";

const mockGet = vi.fn();
const mockDelete = vi.fn();
vi.mock("@api/sucursal.api", () => ({
  sucursalApi: {
    get: (...args) => mockGet(...args),
    getById: vi.fn(),
    save: vi.fn(),
    update: vi.fn(),
    delete: (...args) => mockDelete(...args),
  },
}));

import ListaSucursales from "./index";

const CENTRO = { id: 7, nombre: "Sucursal Centro" };

const pagina = (content, totalElements = content.length) => ({ content, totalElements });

describe("ListaSucursales: listado", () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockDelete.mockReset();
    mockDelete.mockResolvedValue({});
    mockGet.mockResolvedValue(pagina([CENTRO]));
  });

  it("todas las casillas tienen nombre accesible", async () => {
    renderWithProviders(<ListaSucursales />);
    await screen.findByText("Sucursal Centro");

    const casillas = screen.getAllByRole("checkbox");
    expect(casillas).toHaveLength(2);
    expect(casillas[0]).toHaveAccessibleName("Seleccionar todas las sucursales");
    expect(casillas[1]).toHaveAccessibleName("Seleccionar sucursal Sucursal Centro");
  });

  it("el click en la fila abre el detalle, y el de la casilla no", async () => {
    renderWithProviders(<ListaSucursales />);
    await screen.findByText("Sucursal Centro");

    await userEvent.click(screen.getByRole("checkbox", { name: "Seleccionar sucursal Sucursal Centro" }));
    expect(window.location.pathname).toBe("/");
    expect(screen.getByText("1 sucursal seleccionada")).toBeInTheDocument();

    await userEvent.click(screen.getByText("Sin provincia"));
    expect(window.location.pathname).toBe("/sucursales/7");
  });

  it("el nombre es un enlace al detalle, usable con teclado", async () => {
    renderWithProviders(<ListaSucursales />);

    const enlace = await screen.findByRole("link", { name: "Ver detalle de la sucursal Sucursal Centro" });
    enlace.focus();
    await userEvent.keyboard("{Enter}");

    expect(window.location.pathname).toBe("/sucursales/7");
  });

  it("\"sin resultados\" permite limpiar los filtros y vacía los campos", async () => {
    mockGet.mockImplementation(async (params) => pagina(params.nombre ? [] : [CENTRO]));
    renderWithProviders(<ListaSucursales />);
    await screen.findByText("Sucursal Centro");

    await userEvent.type(screen.getByLabelText("Nombre"), "zzz");
    await userEvent.click(await screen.findByRole("button", { name: /Limpiar filtros/ }));

    expect(await screen.findByText("Sucursal Centro")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("");
  });

  it("al borrar la única fila de la última página vuelve a la anterior", async () => {
    const primera = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, nombre: `Sucursal ${i + 1}` }));
    let borrada = false;
    mockDelete.mockImplementation(async () => {
      borrada = true;
    });
    mockGet.mockImplementation(async ({ page }) => {
      const total = borrada ? 10 : 11;
      if (page === 0) return pagina(primera, total);
      return pagina(borrada ? [] : [{ id: 11, nombre: "Sucursal 11" }], total);
    });
    renderWithProviders(<ListaSucursales />);
    await screen.findByText("Sucursal 1");

    await userEvent.click(screen.getByRole("button", { name: "2" }));
    await userEvent.click(await screen.findByRole("button", { name: "Acciones de Sucursal 11" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Eliminar" }));
    const dialogo = await screen.findByRole("dialog");
    await userEvent.click(within(dialogo).getByRole("button", { name: "Eliminar" }));

    await waitFor(() => expect(screen.getByText("Mostrando 1 - 10 de 10 resultados")).toBeInTheDocument());
    expect(screen.getByText("Sucursal 1")).toBeInTheDocument();
  });
});
