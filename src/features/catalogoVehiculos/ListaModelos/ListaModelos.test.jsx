import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockGet, mockGetAllMarcas, mockToCsv } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockGetAllMarcas: vi.fn(),
  mockToCsv: vi.fn(),
}));

vi.mock("@api/vehiculo.api", () => ({
  marcaApi: {
    get: vi.fn(),
    getAll: (...args) => mockGetAllMarcas(...args),
    getById: vi.fn(),
    save: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  modeloApi: {
    get: (...args) => mockGet(...args),
    getAll: vi.fn(),
    getById: vi.fn(),
    save: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@utils/csv", () => ({
  toCsv: mockToCsv,
  buildCsv: vi.fn(),
  downloadBlob: vi.fn(),
  escapeCsvValue: vi.fn(),
  CSV_MAX_ROWS: 5000,
  csvFilename: vi.fn((entidad) => `${entidad}_2026-09-26.csv`),
}));

import { renderWithProviders } from "../../../test/renderWithProviders";
import ListaModelos from "./index";

describe("ListaModelos", () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGetAllMarcas.mockReset();
    mockToCsv.mockReset();
    mockGetAllMarcas.mockResolvedValue([{ id: 1, nombre: "Mercedes-Benz" }]);
  });

  it("renders rows returned by modeloApi.get, incluyendo marca y año", async () => {
    mockGet.mockResolvedValue({
      content: [
        {
          id: 1,
          nombre: "Sprinter",
          anio: 2020,
          marca: { id: 1, nombre: "Mercedes-Benz" },
        },
      ],
      totalElements: 1,
      totalPages: 1,
    });

    renderWithProviders(<ListaModelos />);

    expect(await screen.findByText("Sprinter")).toBeInTheDocument();

    const table = screen.getByRole("table");
    expect(within(table).getByText("Mercedes-Benz")).toBeInTheDocument();
    expect(within(table).getByText("2020")).toBeInTheDocument();
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
  });

  it("shows the empty state when there are no modelos", async () => {
    mockGet.mockResolvedValue({ content: [], totalElements: 0, totalPages: 0 });

    renderWithProviders(<ListaModelos />);

    expect(await screen.findByText("Todavía no hay modelos")).toBeInTheDocument();
  });

  it("exports to CSV with MODELOS_CSV_COLUMNS when clicking Exportar CSV", async () => {
    const user = userEvent.setup();
    const mockData = [
      {
        id: 1,
        nombre: "Sprinter",
        anio: 2020,
        marca: { id: 1, nombre: "Mercedes-Benz" },
      },
      {
        id: 2,
        nombre: "Actros",
        anio: 2021,
        marca: { id: 1, nombre: "Mercedes-Benz" },
      },
    ];

    mockGet.mockResolvedValue({
      content: mockData,
      totalElements: 2,
      totalPages: 1,
    });

    renderWithProviders(<ListaModelos />);

    const exportButton = await screen.findByRole("button", { name: /exportar csv/i });
    await user.click(exportButton);

    await waitFor(() => {
      expect(mockToCsv).toHaveBeenCalledWith(
        mockData,
        expect.arrayContaining([
          expect.objectContaining({ header: "Nombre" }),
          expect.objectContaining({ header: "Marca" }),
          expect.objectContaining({ header: "Año" }),
        ]),
        expect.stringContaining("modelos_")
      );
    });
  });

  it("respeta los filtros aplicados al exportar CSV", async () => {
    const user = userEvent.setup();
    const filteredData = [
      {
        id: 1,
        nombre: "Sprinter",
        anio: 2020,
        marca: { id: 1, nombre: "Mercedes-Benz" },
      },
    ];

    // Primera llamada para cargar la lista
    mockGet.mockResolvedValueOnce({
      content: filteredData,
      totalElements: 1,
      totalPages: 1,
    });

    // Segunda llamada para la exportación (con el filtro)
    mockGet.mockResolvedValueOnce({
      content: filteredData,
      totalElements: 1,
      totalPages: 0,
    });

    renderWithProviders(<ListaModelos />);

    // Esperar a que cargue la página
    await screen.findByText("Sprinter");

    // Aplicar un filtro digitando en el campo de búsqueda
    const searchInput = screen.getByPlaceholderText("Ej: Sprinter");
    await user.type(searchInput, "Sprinter");

    // Esperar a que se aplique el filtro (debounce)
    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: "Sprinter",
        })
      );
    }, { timeout: 2000 });

    // Resetear los mocks para los que vienen
    mockGet.mockClear();
    mockGet.mockResolvedValue({
      content: filteredData,
      totalElements: 1,
      totalPages: 0,
    });

    // Hacer clic en Exportar CSV
    const exportButton = screen.getByRole("button", { name: /exportar csv/i });
    await user.click(exportButton);

    // Verificar que modeloApi.get fue llamado con el filtro "nombre"
    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: "Sprinter",
          page: 0,
          size: 5000,
        })
      );
    });
  });

  it("muestra las pestañas debajo del encabezado", async () => {
    mockGet.mockResolvedValue({ content: [], totalElements: 0, totalPages: 0 });

    renderWithProviders(<ListaModelos />);

    const titulo = await screen.findByRole("heading", { name: "Modelos" });
    expect(
      titulo.compareDocumentPosition(screen.getByRole("tablist")) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("el menú de fila ofrece Editar y Eliminar", async () => {
    const user = userEvent.setup();
    mockGet.mockResolvedValue({
      content: [{ id: 1, nombre: "Actros", anio: 2015, marca: { id: 1, nombre: "Mercedes-Benz" } }],
      totalElements: 1,
      totalPages: 1,
    });

    renderWithProviders(<ListaModelos />);

    await user.click(await screen.findByRole("button", { name: "Acciones de Actros" }));

    // `hidden`: en jsdom (sin layout) el posicionador del menú lo marca como oculto.
    const item = (name) => screen.findByRole("menuitem", { name, hidden: true });
    expect(await item("Editar")).toBeInTheDocument();
    await user.click(await item("Eliminar"));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Actros");
  });

  it("Limpiar filtros vacía el campo y vuelve a pedir sin filtros", async () => {
    const user = userEvent.setup();
    mockGet.mockResolvedValue({ content: [], totalElements: 0, totalPages: 0 });

    renderWithProviders(<ListaModelos />);

    await user.type(screen.getByPlaceholderText("Ej: Sprinter"), "zzz");
    await user.click(
      await screen.findByRole("button", { name: "Limpiar filtros" }, { timeout: 2000 })
    );

    expect(screen.getByPlaceholderText("Ej: Sprinter")).toHaveValue("");
    expect(await screen.findByText("Todavía no hay modelos")).toBeInTheDocument();
  });
});
