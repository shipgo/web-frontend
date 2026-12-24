import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../../test/renderWithProviders";

vi.mock("@api", () => ({
  usuarioApi: { getChoferesDisponibles: vi.fn() },
}));

vi.mock("@contexts/auth", () => ({
  useAuth: () => ({ user: { sucursal: { id: 3, nombre: "Sucursal Norte" } } }),
}));

vi.mock("../hooks/useDisponibilidadParams", () => ({
  useDisponibilidadParams: () => ({
    desde: "2026-08-01T09:00:00",
    hasta: "2026-08-01T17:00:00",
  }),
}));

import { usuarioApi } from "@api";
import ListadoChoferes from "./ListadoChoferes";
import { FormProvider, useForm } from "../contexts/EnviosFormContext";

const JUAN = { id: 10, nombre: "Juan", apellido: "Perez" };

const Harness = () => {
  const form = useForm({ initialValues: { choferes: [] } });
  return (
    <FormProvider form={form}>
      <ListadoChoferes />
    </FormProvider>
  );
};

describe("ListadoChoferes — sucursal del viaje (SHG-FE-132)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usuarioApi.getChoferesDisponibles.mockResolvedValue([JUAN]);
  });

  it("pide sólo los choferes de la sucursal del usuario (la del viaje que se crea)", async () => {
    renderWithProviders(<Harness />);

    await waitFor(() =>
      expect(usuarioApi.getChoferesDisponibles).toHaveBeenCalledWith(
        expect.objectContaining({ sucursalId: 3 }),
      ),
    );
    expect(await screen.findByText(/Juan/)).toBeInTheDocument();
  });
});

describe("ListadoChoferes — buscador sin acentos (SHG-FE-139)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usuarioApi.getChoferesDisponibles.mockResolvedValue([
      { id: 11, nombre: "José", apellido: "Pérez" },
      { id: 12, nombre: "Laura", apellido: "Gomez" },
    ]);
  });

  it.each(["jose", "JOSÉ", "perez"])("buscar %s encuentra a José Pérez y oculta a Laura", async (consulta) => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);

    await screen.findByText(/José/);
    await user.type(screen.getByPlaceholderText("Nombre, email o teléfono..."), consulta);

    expect(screen.getByText(/José/)).toBeInTheDocument();
    expect(screen.queryByText(/Laura/)).not.toBeInTheDocument();
  });
});

describe("ListadoChoferes — teclado (FE-12)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usuarioApi.getChoferesDisponibles.mockResolvedValue([JUAN]);
  });

  it("con Tab y Espacio se elige y se quita un chofer", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    const juan = await screen.findByRole("button", { name: /Juan Perez/ });

    // Actualizar listado -> buscador -> primer chofer.
    await user.tab();
    await user.tab();
    await user.tab();
    expect(juan).toHaveFocus();

    await user.keyboard(" ");
    expect(juan).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(juan).toHaveAttribute("aria-pressed", "false");
  });
});
