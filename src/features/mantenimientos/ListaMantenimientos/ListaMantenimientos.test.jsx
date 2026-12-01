import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../test/renderWithProviders";

vi.mock("@api/mantenimiento.api", () => ({
  mantenimientoApi: {
    get: vi.fn(),
    delete: vi.fn(),
  },
  tipoMantenimientoApi: { getAll: vi.fn() },
}));

import { mantenimientoApi } from "@api/mantenimiento.api";
import ListaMantenimientos from "./index";

const MANTENIMIENTO = {
  id: 1,
  nombreMecanico: "Juan",
  apellidoMecanico: "Pérez",
  fechaHoraMantenimiento: "2026-06-15T09:00:00",
  fechaHoraRegistro: "2026-06-01T12:00:00",
  tipoMantenimiento: { id: 3, nombre: "Cambio de aceite" },
  vehiculo: {
    id: 7,
    patente: "AB123CD",
    modelo: { nombre: "Hilux", marca: { nombre: "Toyota" } },
  },
  sucursal: { id: 2, nombre: "Sucursal Centro" },
};

describe("ListaMantenimientos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza filas con los campos reales de MantenimientoDTO (sin estado ni costo)", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [MANTENIMIENTO],
      totalElements: 1,
      totalPages: 1,
    });

    renderWithProviders(<ListaMantenimientos />);

    expect(await screen.findByText("AB123CD")).toBeInTheDocument();
    expect(screen.getByText("Toyota Hilux")).toBeInTheDocument();
    expect(screen.getByText("Cambio de aceite")).toBeInTheDocument();
    expect(screen.getByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByText("Sucursal Centro")).toBeInTheDocument();
    // No hay columnas inventadas de estado / costo.
    expect(screen.queryByText("Estado")).not.toBeInTheDocument();
    expect(screen.queryByText("Costo")).not.toBeInTheDocument();
  });

  it("muestra el empty-state cuando no hay mantenimientos", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [],
      totalElements: 0,
      totalPages: 0,
    });

    renderWithProviders(<ListaMantenimientos />);

    expect(
      await screen.findByText("Todavía no hay mantenimientos"),
    ).toBeInTheDocument();
  });

  it("inicializa el filtro patente desde la URL con un solo fetch (SHG-FE-098: link desde Vehículos)", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [],
      totalElements: 0,
      totalPages: 0,
    });

    renderWithProviders(<ListaMantenimientos />, { route: "/mantenimientos?patente=AB123CD" });

    await waitFor(() => expect(mantenimientoApi.get).toHaveBeenCalled());

    expect(screen.getByLabelText("Patente")).toHaveValue("AB123CD");

    // Regresión (pedido del revisor en PR #212): el filtro de la URL se
    // aplicaba en un `useEffect` posterior al primer `useQuery`, así que el
    // primer fetch salía sin `patente` (`{page:0,size:10}`) y un segundo
    // fetch inmediatamente después ya la incluía. Se espera más que el
    // debounce de 500ms de `ListaMantenimientosFiltros` para confirmar que
    // ese segundo fetch no vuelve a aparecer.
    await new Promise((resolve) => setTimeout(resolve, 600));

    expect(mantenimientoApi.get).toHaveBeenCalledTimes(1);
    expect(mantenimientoApi.get).toHaveBeenCalledWith(
      expect.objectContaining({ patente: "AB123CD", page: 0, size: 10 }),
    );
  });

  it("manda los filtros con los nombres exactos de MantenimientoFilter (nombre / patente)", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [],
      totalElements: 0,
      totalPages: 0,
    });

    const user = userEvent.setup();
    renderWithProviders(<ListaMantenimientos />);

    await waitFor(() => expect(mantenimientoApi.get).toHaveBeenCalled());

    await user.type(screen.getByLabelText("Patente"), "AB123");

    await waitFor(() => {
      const lastCall = mantenimientoApi.get.mock.calls.at(-1)[0];
      expect(lastCall.patente).toBe("AB123");
      expect(lastCall.page).toBe(0);
    });
  });

  it("muestra un toast de warning (no error genérico) cuando el DELETE devuelve 409", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [MANTENIMIENTO],
      totalElements: 1,
      totalPages: 1,
    });
    mantenimientoApi.delete.mockRejectedValue({
      response: {
        status: 409,
        data: { statusCode: 409, message: "No se puede eliminar el mantenimiento." },
      },
    });

    const user = userEvent.setup();
    renderWithProviders(<ListaMantenimientos />);

    expect(await screen.findByText("AB123CD")).toBeInTheDocument();

    const table = screen.getByRole("table");
    await user.click(within(table).getByRole("button", { name: "Acciones de AB123CD" }));
    await user.click(await screen.findByRole("menuitem", { name: "Eliminar", hidden: true }));
    await user.click(await screen.findByRole("button", { name: "Eliminar" }));

    expect(await screen.findByText("No se puede eliminar")).toBeInTheDocument();
  });

  it("abre el detalle con click en la fila o Enter en el enlace, no desde el checkbox", async () => {
    mantenimientoApi.get.mockResolvedValue({
      content: [MANTENIMIENTO],
      totalElements: 1,
      totalPages: 1,
    });

    const user = userEvent.setup();
    renderWithProviders(<ListaMantenimientos />);
    await screen.findByText("AB123CD");

    const checkbox = screen.getByRole("checkbox", { name: "Seleccionar mantenimiento 1" });
    await user.click(checkbox);
    checkbox.focus();
    await user.keyboard("{Enter}");
    expect(window.location.pathname).toBe("/");

    const enlace = screen.getByRole("link", { name: "Ver detalle del mantenimiento 1 de AB123CD" });
    await user.click(screen.getByText("Juan Pérez"));
    expect(window.location.pathname).toBe("/mantenimientos/1");

    window.history.pushState({}, "", "/");
    enlace.focus();
    await user.keyboard("{Enter}");
    expect(window.location.pathname).toBe("/mantenimientos/1");
  });

  it("'Limpiar filtros' vacía el campo, saca ?patente= y vuelve a pedir sin filtros", async () => {
    mantenimientoApi.get.mockImplementation(({ patente }) =>
      Promise.resolve(
        patente
          ? { content: [], totalElements: 0, totalPages: 0 }
          : { content: [MANTENIMIENTO], totalElements: 1, totalPages: 1 },
      ),
    );

    const user = userEvent.setup();
    renderWithProviders(<ListaMantenimientos />, { route: "/mantenimientos?patente=ZZ999ZZ" });

    await user.click(await screen.findByRole("button", { name: "Limpiar filtros" }));

    expect(await screen.findByText("Juan Pérez")).toBeInTheDocument();
    expect(screen.getByLabelText("Patente")).toHaveValue("");
    expect(window.location.search).toBe("");
  });
});
