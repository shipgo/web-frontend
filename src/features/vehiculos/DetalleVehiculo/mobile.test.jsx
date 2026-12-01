import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../test/renderWithProviders";

vi.mock("@hooks/useIsMobile", () => ({ useIsMobile: () => true, MOBILE_QUERY: "" }));

vi.mock("wouter", async () => {
  const actual = await vi.importActual("wouter");
  return { ...actual, useParams: () => ({ id: "1" }), useLocation: () => ["/vehiculos/1", mockNavigate] };
});

const mockNavigate = vi.fn();
const mockGetById = vi.fn();
vi.mock("@api", () => ({
  mantenimientoApi: { get: vi.fn() },
  vehiculoApi: { getById: (...args) => mockGetById(...args) },
}));

import DetalleVehiculo from "./index";

describe("DetalleVehiculo en mobile", () => {
  beforeEach(() => vi.clearAllMocks());

  it("Editar va en la barra fija y las secciones son un acordeón", async () => {
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD" });
    renderWithProviders(<DetalleVehiculo />);

    const bar = await screen.findByTestId("sticky-action-bar");
    expect(bar).toHaveTextContent("Editar");
    expect(screen.getByRole("button", { name: /Especificaciones técnicas/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /Ruedas y capacidad/ })).toHaveAttribute("aria-expanded", "false");
  });

  it('"Ver mantenimientos" va en el menú de la barra', async () => {
    mockGetById.mockResolvedValue({ id: 1, patente: "AB123CD" });
    const user = userEvent.setup();
    renderWithProviders(<DetalleVehiculo />);

    await screen.findByTestId("sticky-action-bar");
    expect(screen.queryByRole("button", { name: "Ver mantenimientos" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Más acciones" }));
    await user.click(await screen.findByText("Ver mantenimientos"));

    expect(mockNavigate).toHaveBeenCalledWith("~/mantenimientos?patente=AB123CD");
  });

  it("con error no hay barra de acciones", async () => {
    mockGetById.mockRejectedValue(new Error("Boom"));
    renderWithProviders(<DetalleVehiculo />);

    expect(await screen.findByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    expect(screen.queryByTestId("sticky-action-bar")).not.toBeInTheDocument();
  });
});
