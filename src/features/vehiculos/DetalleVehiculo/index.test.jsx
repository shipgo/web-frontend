import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../test/renderWithProviders";

const mockNavigate = vi.fn();

vi.mock("wouter", async () => {
  const actual = await vi.importActual("wouter");
  return {
    ...actual,
    useParams: () => ({ id: "1" }),
    useLocation: () => ["/vehiculos/1", mockNavigate],
  };
});

const mockGetById = vi.fn();
const mockGetMantenimientos = vi.fn();

vi.mock("@api", () => ({
  mantenimientoApi: {
    get: (...args) => mockGetMantenimientos(...args),
  },
  vehiculoApi: {
    getById: (...args) => mockGetById(...args),
  },
}));

import DetalleVehiculo from "./index";

const renderDetalle = () => renderWithProviders(<DetalleVehiculo />);

describe("DetalleVehiculo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("indica 'En mantenimiento hasta el …' con el campo mantenimiento del vehículo, sin consultar mantenimientos (SHG-FE-118)", async () => {
    mockGetById.mockResolvedValue({
      id: 1,
      patente: "AB123CD",
      mantenimiento: {
        id: 3,
        fechaHoraMantenimiento: "2020-01-01T08:00:00",
        fechaHoraFin: "2099-12-31T18:30:00.000",
        vigente: true,
      },
    });
    renderDetalle();
    expect(
      await screen.findByText("En mantenimiento hasta el 31/12/2099 18:30"),
    ).toBeInTheDocument();
    expect(mockGetById).toHaveBeenCalledTimes(1);
    expect(mockGetMantenimientos).not.toHaveBeenCalled();
  });

  it("indica 'Mantenimiento programado …' si el mantenimiento es el próximo (vigente: false)", async () => {
    mockGetById.mockResolvedValue({
      id: 1,
      patente: "AB123CD",
      mantenimiento: {
        id: 4,
        fechaHoraMantenimiento: "2099-12-30T08:00:00.000",
        fechaHoraFin: "2099-12-31T18:30:00.000",
        vigente: false,
      },
    });
    renderDetalle();
    expect(
      await screen.findByText(
        "Mantenimiento programado del 30/12/2099 08:00 al 31/12/2099 18:30",
      ),
    ).toBeInTheDocument();
  });

  it("sin el campo mantenimiento no muestra el indicador", async () => {
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD" });
    renderDetalle();
    await screen.findByText("AB123CD");
    expect(screen.queryByText(/mantenimiento (hasta|programado)/i)).not.toBeInTheDocument();
  });

  it('"Ver mantenimientos" navega al historial filtrado por patente (SHG-FE-098)', async () => {
    mockGetById.mockResolvedValue({
      id: 1,
      patente: "AB123CD",
      modelo: { nombre: "Hilux", marca: { nombre: "Toyota" } },
    });

    const user = userEvent.setup();
    renderDetalle();

    const boton = await screen.findByRole("button", { name: "Ver mantenimientos" });
    await user.click(boton);

    expect(mockNavigate).toHaveBeenCalledWith("~/mantenimientos?patente=AB123CD");
  });

  it("un 404 muestra 'Vehículo no encontrado' con link al listado, sin toast ni redirección (SHG-FE-104)", async () => {
    mockGetById.mockRejectedValue(
      Object.assign(new Error("Not found"), { response: { status: 404 } }),
    );

    renderDetalle();

    expect(await screen.findByText("Vehículo no encontrado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /volver a vehículos/i })).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(mockGetById).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
  });

  it("muestra el estado de carga debajo del encabezado, sin acciones", () => {
    mockGetById.mockReturnValue(new Promise(() => {}));

    renderDetalle();

    expect(screen.getByText("Cargando vehículo...")).toBeInTheDocument();
    expect(screen.getByText("Detalle de vehículo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
  });

  it('un error que no es 404 se muestra en pantalla y "Reintentar" vuelve a pedir el vehículo', async () => {
    mockGetById.mockRejectedValueOnce(
      Object.assign(new Error("Boom"), { response: { status: 500 } }),
    );
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD" });

    const user = userEvent.setup();
    renderDetalle();

    expect(await screen.findByText("No se pudo cargar el vehículo")).toBeInTheDocument();
    expect(
      screen.getByText("No pudimos cargar el vehículo. Probá de nuevo en unos minutos."),
    ).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("AB123CD")).toBeInTheDocument();
    expect(mockGetById).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["disponible", "Disponible"],
    ["asignado_a_viaje", "Asignado a viaje"],
    ["en_viaje", "En viaje"],
    ["en_service", "En service"],
    ["fuera_de_servicio", "Fuera de servicio"],
  ])("el badge del estado %s dice \"%s\"", async (estado, etiqueta) => {
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD", estado });

    renderDetalle();

    const resumen = await screen.findByTestId("detail-summary-card");
    expect(within(resumen).getByText(etiqueta)).toBeInTheDocument();
  });

  it("el resumen y las secciones muestran los datos del vehículo", async () => {
    mockGetById.mockResolvedValue({
      id: 1,
      patente: "AB123CD",
      modelo: { nombre: "Hilux", marca: { nombre: "Toyota" } },
      tipoVehiculo: { nombre: "Camioneta" },
      anioCompra: 2020,
      kilometraje: 120000,
      sucursal: { nombre: "ShipGo Centro" },
      combustible: { nombre: "Gasoil" },
      consumoPromedio: 25,
      tipoRueda: { nombre: "Campana" },
      cantidadRuedas: 6,
      pesoMaximo: 15000,
    });

    renderDetalle();

    const resumen = await screen.findByTestId("detail-summary-card");
    for (const texto of ["Toyota Hilux", "Camioneta", "2020", "120.000 km", "ShipGo Centro"]) {
      expect(within(resumen).getByText(texto)).toBeInTheDocument();
    }
    for (const texto of [
      "Combustible y consumo",
      "Gasoil",
      "25 L/100km",
      "Rodado y carga máxima",
      "Campana",
      "6",
      "15.000 kg",
    ]) {
      expect(screen.getByText(texto)).toBeInTheDocument();
    }
    expect(screen.queryByText("Información adicional")).not.toBeInTheDocument();
  });

  it('en el encabezado "Ver mantenimientos" va antes que "Editar"', async () => {
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD" });

    const user = userEvent.setup();
    renderDetalle();

    const ver = await screen.findByRole("button", { name: "Ver mantenimientos" });
    const editar = screen.getByRole("button", { name: "Editar" });
    expect(ver.compareDocumentPosition(editar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(editar);
    expect(mockNavigate).toHaveBeenCalledWith("~/vehiculos/1/editar");
  });

  it('no muestra "Ver mantenimientos" mientras no hay patente disponible', async () => {
    mockGetById.mockResolvedValue({ id: 1, patente: "" });

    renderDetalle();

    await waitFor(() => expect(mockGetById).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: "Ver mantenimientos" })).not.toBeInTheDocument();
  });
});
