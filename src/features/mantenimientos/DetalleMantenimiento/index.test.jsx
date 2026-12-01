import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../test/renderWithProviders";

const { mockNavigate, mockIsMobile } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockIsMobile: vi.fn(),
}));

vi.mock("@hooks/useIsMobile", () => ({
  useIsMobile: () => mockIsMobile(),
  MOBILE_QUERY: "",
}));

vi.mock("wouter", async () => {
  const actual = await vi.importActual("wouter");
  return {
    ...actual,
    useParams: () => ({ id: "3" }),
    useLocation: () => ["/mantenimientos/3", mockNavigate],
  };
});

vi.mock("@api/mantenimiento.api", () => ({
  mantenimientoApi: { getById: vi.fn() },
  tipoMantenimientoApi: { getAll: vi.fn() },
}));

import { mantenimientoApi } from "@api/mantenimiento.api";
import DetalleMantenimiento from "./index";

const MANTENIMIENTO = {
  id: 3,
  nombreMecanico: "Oscar",
  apellidoMecanico: "Romero",
  descripcion: "Cambio de filtros",
  fechaHoraMantenimiento: "2026-11-26T17:12:00",
  fechaHoraFin: "2026-11-27T17:12:00",
  fechaHoraRegistro: "2026-11-24T16:12:00",
  tipoMantenimiento: { id: 1, nombre: "Service" },
  vehiculo: { id: 7, patente: "AA777AA", modelo: { nombre: "Actros", marca: { nombre: "Mercedes-Benz" } } },
  sucursal: { id: 1, nombre: "ShipGo Centro" },
};

const httpError = (status) => Object.assign(new Error("HTTP"), { response: { status } });

describe("DetalleMantenimiento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsMobile.mockReturnValue(false);
    mantenimientoApi.getById.mockResolvedValue(MANTENIMIENTO);
  });

  it("muestra la carga debajo del encabezado y sin Editar", () => {
    mantenimientoApi.getById.mockReturnValue(new Promise(() => {}));

    renderWithProviders(<DetalleMantenimiento />);

    expect(screen.getByText("Cargando mantenimiento...")).toBeInTheDocument();
    expect(screen.getByText("Detalle de mantenimiento")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
  });

  it("muestra resumen y secciones, y Editar en el encabezado", async () => {
    renderWithProviders(<DetalleMantenimiento />);

    expect(await screen.findByText("Mantenimiento #3")).toBeInTheDocument();
    expect(screen.getByText("Service")).toBeInTheDocument();
    expect(screen.getByText("AA777AA · Mercedes-Benz Actros")).toBeInTheDocument();
    for (const texto of [
      "26/11/2026 17:12",
      "27/11/2026 17:12",
      "24/11/2026 16:12",
      "ShipGo Centro",
      "Unidad del mantenimiento",
      "Persona a cargo del trabajo",
      "Oscar",
      "Romero",
      "Detalle del trabajo",
      "Cambio de filtros",
    ]) {
      expect(screen.getByText(texto)).toBeInTheDocument();
    }
    expect(screen.queryByTestId("sticky-action-bar")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(mockNavigate).toHaveBeenCalledWith("~/mantenimientos/3/editar");
  });

  it("sin descripción no hay sección Descripción", async () => {
    mantenimientoApi.getById.mockResolvedValue({ ...MANTENIMIENTO, descripcion: "  " });

    renderWithProviders(<DetalleMantenimiento />);

    await screen.findByText("Mantenimiento #3");
    expect(screen.queryByText("Descripción")).not.toBeInTheDocument();
  });

  it("en mobile usa el título corto y Editar en la barra fija", async () => {
    mockIsMobile.mockReturnValue(true);

    renderWithProviders(<DetalleMantenimiento />);

    await screen.findByText("Mantenimiento #3");
    expect(screen.getByRole("heading", { name: "Mantenimiento" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Editar" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Vehículo" })).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(screen.getByTestId("sticky-action-bar")).toHaveTextContent("Editar");
    expect(mockNavigate).toHaveBeenCalledWith("~/mantenimientos/3/editar");
  });

  it("un 404 muestra 'Mantenimiento no encontrado' con link al listado, sin reintento ni toasts (SHG-FE-104)", async () => {
    mockIsMobile.mockReturnValue(true);
    mantenimientoApi.getById.mockRejectedValue(httpError(404));

    renderWithProviders(<DetalleMantenimiento />);

    expect(await screen.findByText("Mantenimiento no encontrado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a mantenimientos" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("sticky-action-bar")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(mantenimientoApi.getById).toHaveBeenCalledTimes(1);
  });

  it("otro error queda en pantalla y 'Reintentar' vuelve a pedir", async () => {
    mantenimientoApi.getById.mockRejectedValueOnce(httpError(500));

    renderWithProviders(<DetalleMantenimiento />);

    expect(await screen.findByText("No se pudo cargar el mantenimiento")).toBeInTheDocument();
    expect(
      screen.getByText("No pudimos cargar el mantenimiento. Probá de nuevo en unos minutos."),
    ).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Mantenimiento #3")).toBeInTheDocument();
    expect(mantenimientoApi.getById).toHaveBeenCalledTimes(2);
  });
});
