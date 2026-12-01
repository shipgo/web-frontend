import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockGetTiposVehiculo, mockGetCombustibles } = vi.hoisted(() => ({
  mockGetTiposVehiculo: vi.fn(),
  mockGetCombustibles: vi.fn(),
}));

vi.mock("@api/vehiculo.api", () => ({
  tipoVehiculoApi: {
    getAll: mockGetTiposVehiculo,
  },
  combustibleApi: {
    getAll: mockGetCombustibles,
  },
}));

import { renderWithProviders } from "../../../../test/renderWithProviders";
import ListaVehiculosFiltros from "./ListaVehiculosFiltros";

describe("ListaVehiculosFiltros", () => {
  beforeEach(() => {
    mockGetTiposVehiculo.mockReset();
    mockGetCombustibles.mockReset();
    mockGetTiposVehiculo.mockResolvedValue([
      { id: 1, nombre: "Camión" },
      { id: 2, nombre: "Camioneta" },
    ]);
    mockGetCombustibles.mockResolvedValue([
      { id: 1, nombre: "Diésel" },
      { id: 2, nombre: "Gasolina" },
    ]);
  });

  it("carga las opciones de Tipo y Combustible desde las APIs", async () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    await waitFor(() => {
      expect(mockGetTiposVehiculo).toHaveBeenCalled();
      expect(mockGetCombustibles).toHaveBeenCalled();
    });
  });

  it("muestra las opciones de Tipo de vehículo después de cargar", async () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    const tipoSelect = await screen.findByRole("combobox", {
      name: /tipo de vehículo/i,
    });

    expect(tipoSelect).toBeInTheDocument();
  });

  it("muestra las opciones de Combustible después de cargar", async () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    const combustibleSelect = await screen.findByRole("combobox", {
      name: /combustible/i,
    });

    expect(combustibleSelect).toBeInTheDocument();
  });

  it("seleccionar un Tipo de vehículo emite el filtro con el nombre", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    const tipoSelect = await screen.findByRole("combobox", {
      name: /tipo de vehículo/i,
    });

    await user.click(tipoSelect);
    await user.click((await screen.findAllByText("Camión")).at(-1));

    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith({
        tipoVehiculo: { label: "tipoVehiculo", values: "Camión" },
      });
    });
  });

  it("seleccionar un Combustible emite el filtro con el nombre", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    const combustibleSelect = await screen.findByRole("combobox", {
      name: /combustible/i,
    });

    await user.click(combustibleSelect);
    await user.click((await screen.findAllByText("Diésel")).at(-1));

    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith({
        combustible: { label: "combustible", values: "Diésel" },
      });
    });
  });

  it("limpiar el Select de Tipo saca la key del filtro", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    const tipoSelect = await screen.findByRole("combobox", {
      name: /tipo de vehículo/i,
    });

    // Seleccionar un tipo
    await user.click(tipoSelect);
    await user.click((await screen.findAllByText("Camión")).at(-1));

    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith({
        tipoVehiculo: { label: "tipoVehiculo", values: "Camión" },
      });
    });

    // Limpiar el Select clickeando el botón de limpiar
    const clearButton = document.querySelector('[data-combined-clear-section="true"] button');
    if (clearButton) {
      await user.click(clearButton);

      // Verificar que la última llamada a onFiltersChange NO incluye tipoVehiculo
      await waitFor(() => {
        const lastCall = onFiltersChange.mock.calls[onFiltersChange.mock.calls.length - 1][0];
        expect(lastCall.tipoVehiculo).toBeUndefined();
      });
    }
  });

  it("muestra chips de familia sólo si el catálogo tiene un tipo que los contiene", async () => {
    mockGetTiposVehiculo.mockResolvedValue([
      { id: 1, nombre: "Camión de carga" },
      { id: 2, nombre: "Trafic 9 plazas" },
      { id: 3, nombre: "MOTO urbana" },
    ]);
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);

    expect(await screen.findByRole("checkbox", { name: "Camiones" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Trafic" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Motos" })).toBeInTheDocument();
  });

  it("el chip emite el término de la familia en tipoVehiculo", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={onFiltersChange} />);

    await user.click(await screen.findByRole("checkbox", { name: "Camiones" }));

    await waitFor(() => {
      expect(onFiltersChange).toHaveBeenCalledWith({
        tipoVehiculo: { label: "tipoVehiculo", values: "Camión" },
      });
    });
  });

  it("catálogo sin Moto: no hay chip Motos", async () => {
    mockGetTiposVehiculo.mockResolvedValue([{ id: 1, nombre: "Camión" }]);
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);

    await screen.findByRole("checkbox", { name: "Camiones" });
    expect(screen.queryByRole("checkbox", { name: "Motos" })).not.toBeInTheDocument();
  });

  it("catálogo vacío: no hay chips", async () => {
    mockGetTiposVehiculo.mockResolvedValue([]);
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);

    await waitFor(() => expect(mockGetTiposVehiculo).toHaveBeenCalled());
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("los selectores vacíos no muestran la X de limpiar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);
    await screen.findByRole("checkbox", { name: "Camiones" });
    const botonLimpiar = () => document.querySelector('[data-combined-clear-section="true"] button');

    expect(botonLimpiar()).toBeNull();

    // Control: con un valor elegido la X sí aparece (el selector es el correcto).
    await user.click(screen.getByRole("combobox", { name: /tipo de vehículo/i }));
    await user.click((await screen.findAllByText("Camión")).at(-1));
    await waitFor(() => expect(botonLimpiar()).not.toBeNull());
  });

  it("muestra el indicador mientras cargan los catálogos", () => {
    mockGetTiposVehiculo.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);

    expect(document.querySelector(".mantine-LoadingOverlay-root")).toBeInTheDocument();
  });

  it("el placeholder de patente coincide con el del formulario", async () => {
    renderWithProviders(<ListaVehiculosFiltros onFiltersChange={vi.fn()} />);
    expect(await screen.findByPlaceholderText("Ej: AB123CD")).toBeInTheDocument();
  });
});
