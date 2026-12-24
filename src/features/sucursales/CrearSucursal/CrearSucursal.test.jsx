import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppShell, MantineProvider } from "@mantine/core";

import CrearSucursal from "./index";
import { TestQueryProvider } from "../../../test/TestQueryProvider";

const mockSave = vi.fn();
const mockGetAllProvincias = vi.fn();
const mockGetAllLocalidades = vi.fn();

vi.mock("@api", () => ({
  sucursalApi: {
    save: (...args) => mockSave(...args),
    getById: vi.fn(),
    update: vi.fn(),
  },
  provinciaApi: {
    getAll: (...args) => mockGetAllProvincias(...args),
  },
  localidadApi: {
    getByProvincia: (...args) => mockGetAllLocalidades(...args),
  },
}));

// `SucursalForm` monta `<PageFooter>` (`AppShellFooter`), que necesita un
// `<AppShell>` ancestro — lo provee `src/app/layout` en la app real.
const renderWithProviders = (ui) =>
  render(
    <TestQueryProvider><MantineProvider>
      <AppShell footer={{ height: 60 }}>{ui}</AppShell>
    </MantineProvider></TestQueryProvider>
  );

describe("CrearSucursal", () => {
  beforeEach(() => {
    mockSave.mockReset();
    mockGetAllProvincias.mockReset();
    mockGetAllLocalidades.mockReset();
    mockGetAllProvincias.mockResolvedValue([{ id: 2, nombre: "Córdoba" }]);
    mockGetAllLocalidades.mockResolvedValue([
      { id: 5, nombre: "Córdoba Capital" },
    ]);
  });

  it("submits a payload matching the SucursalReqDTO nested shape", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CrearSucursal />);

    await waitFor(() => expect(mockGetAllProvincias).toHaveBeenCalled());

    await user.type(screen.getByLabelText(/^Nombre/), "Sucursal Norte");
    await user.type(screen.getByLabelText(/^Prefijo/), "351");
    await user.type(screen.getByLabelText(/^Teléfono/), "3511234567");
    await user.type(screen.getByLabelText(/^Email/), "norte@shipgo.com");
    await user.type(screen.getByLabelText(/^Calle/), "Av. Colón");
    await user.type(screen.getByLabelText(/^Número/), "1234");

    await user.click(screen.getByRole("combobox", { name: /^Provincia/ }));
    await user.click(await screen.findByText("Córdoba"));

    await waitFor(() => expect(mockGetAllLocalidades).toHaveBeenCalled());

    await user.click(screen.getByRole("combobox", { name: /^Localidad/ }));
    await user.click(await screen.findByText("Córdoba Capital"));

    await user.click(screen.getByRole("button", { name: /crear sucursal/i }));

    await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));

    expect(mockSave).toHaveBeenCalledWith({
      nombre: "Sucursal Norte",
      email: "norte@shipgo.com",
      prefijo: "351",
      telefono: "3511234567",
      puntoEntrega: {
        numeroCalle: "1234",
        nombreCalle: "Av. Colón",
        localidadID: 5,
      },
    });
  });

  it("manda email null cuando se deja vacío (opcional, SHG-BE-008)", async () => {
    const user = userEvent.setup();
    mockSave.mockResolvedValue({});
    renderWithProviders(<CrearSucursal />);

    await waitFor(() => expect(mockGetAllProvincias).toHaveBeenCalled());

    await user.type(screen.getByLabelText(/^Nombre/), "Sucursal Norte");
    await user.type(screen.getByLabelText(/^Prefijo/), "351");
    await user.type(screen.getByLabelText(/^Teléfono/), "3511234567");
    await user.type(screen.getByLabelText(/^Calle/), "Av. Colón");
    await user.type(screen.getByLabelText(/^Número/), "1234");

    await user.click(screen.getByRole("combobox", { name: /^Provincia/ }));
    await user.click(await screen.findByText("Córdoba"));

    await waitFor(() => expect(mockGetAllLocalidades).toHaveBeenCalled());

    await user.click(screen.getByRole("combobox", { name: /^Localidad/ }));
    await user.click(await screen.findByText("Córdoba Capital"));

    await user.click(screen.getByRole("button", { name: /crear sucursal/i }));

    await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));
    expect(mockSave.mock.calls[0][0].email).toBeNull();
  });

  it("marca errores por campo del backend tras quitar el prefijo puntoEntrega", async () => {
    const user = userEvent.setup();
    mockSave.mockRejectedValue({
      response: {
        status: 400,
        data: {
          statusCode: 400,
          message: "Error de validación",
          fields: [
            { field: "puntoEntrega.numeroCalle", error: "no puede estar vacío" },
          ],
        },
      },
    });
    renderWithProviders(<CrearSucursal />);

    await waitFor(() => expect(mockGetAllProvincias).toHaveBeenCalled());

    await user.type(screen.getByLabelText(/^Nombre/), "Sucursal Norte");
    await user.type(screen.getByLabelText(/^Prefijo/), "351");
    await user.type(screen.getByLabelText(/^Teléfono/), "3511234567");
    await user.type(screen.getByLabelText(/^Calle/), "Av. Colón");
    await user.type(screen.getByLabelText(/^Número/), "1234");

    await user.click(screen.getByRole("combobox", { name: /^Provincia/ }));
    await user.click(await screen.findByText("Córdoba"));
    await waitFor(() => expect(mockGetAllLocalidades).toHaveBeenCalled());
    await user.click(screen.getByRole("combobox", { name: /^Localidad/ }));
    await user.click(await screen.findByText("Córdoba Capital"));

    await user.click(screen.getByRole("button", { name: /crear sucursal/i }));

    await waitFor(() => expect(mockSave).toHaveBeenCalled());
    expect(
      await screen.findByText("no puede estar vacío")
    ).toBeInTheDocument();
  });

  it("enviar vacío o con teléfono/prefijo no numérico muestra errores inline (SHG-FE-107)", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<CrearSucursal />);
    await waitFor(() => expect(mockGetAllProvincias).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: /crear sucursal/i }));
    expect(await screen.findByText("Ingresá el nombre.")).toBeInTheDocument();
    expect(screen.getByText("Ingresá el prefijo.")).toBeInTheDocument();
    expect(screen.getByText("Ingresá el teléfono.")).toBeInTheDocument();
    expect(container.querySelector("form")).toHaveAttribute("novalidate");

    await user.type(screen.getByLabelText(/^Prefijo/), "abc");
    await user.type(screen.getByLabelText(/^Teléfono/), "12x");
    await user.click(screen.getByRole("button", { name: /crear sucursal/i }));
    expect(await screen.findByText("El prefijo solo puede tener números.")).toBeInTheDocument();
    expect(screen.getByText("El teléfono solo puede tener números.")).toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();
  });
});
