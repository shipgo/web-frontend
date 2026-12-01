import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Route, Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

vi.mock("@api", () => ({
  usuarioApi: {
    getById: vi.fn(),
    requestPasswordReset: vi.fn(),
  },
}));

import { usuarioApi } from "@api";
import { useAuthStore } from "@stores/auth.store";
import DetalleUsuario from "./index";

const ADMIN = { id: 1, username: "yo", authorities: ["ROLE_ADMIN"] };
const SUPERUSER = { id: 9, username: "su", authorities: ["ROLE_SUPERUSER"] };
const mk = (id, role) => ({
  id,
  nombre: "Nom",
  apellido: `Ape${id}`,
  username: `u${id}`,
  email: `u${id}@shipgo.com`,
  authorities: [role],
});

const renderRuta = (id) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { hook } = memoryLocation({ path: `/usuarios/${id}`, static: true });
  render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <ModalsProvider>
          <Router hook={hook}>
            <Route path="/usuarios/:id" component={DetalleUsuario} />
          </Router>
        </ModalsProvider>
      </MantineProvider>
    </QueryClientProvider>,
  );
};

const renderDetalle = async (currentUser, target) => {
  useAuthStore.setState({ user: currentUser });
  usuarioApi.getById.mockResolvedValue(target);
  renderRuta(target.id);
  await screen.findByTestId("detail-summary-card", {}, { timeout: 5000 });
};

describe("DetalleUsuario — Restablecer contraseña (SHG-FE-123)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("un ADMIN no lo ve sobre otro ADMIN", async () => {
    await renderDetalle(ADMIN, mk(2, "ROLE_ADMIN"));
    expect(screen.queryByRole("button", { name: /Restablecer contraseña/ })).not.toBeInTheDocument();
  });

  it("un ADMIN no lo ve sobre el SUPERUSER", async () => {
    await renderDetalle(ADMIN, mk(3, "ROLE_SUPERUSER"));
    expect(screen.queryByRole("button", { name: /Restablecer contraseña/ })).not.toBeInTheDocument();
  });

  it("un ADMIN lo ve sobre un chofer", async () => {
    await renderDetalle(ADMIN, mk(4, "ROLE_CHOFER"));
    expect(screen.getByRole("button", { name: /Restablecer contraseña/ })).toBeInTheDocument();
  });

  it("un ADMIN lo ve sobre su propio usuario", async () => {
    await renderDetalle(ADMIN, mk(1, "ROLE_ADMIN"));
    expect(screen.getByRole("button", { name: /Restablecer contraseña/ })).toBeInTheDocument();
  });

  it("un SUPERUSER lo ve sobre otro ADMIN", async () => {
    await renderDetalle(SUPERUSER, mk(2, "ROLE_ADMIN"));
    expect(screen.getByRole("button", { name: /Restablecer contraseña/ })).toBeInTheDocument();
  });
});

describe("DetalleUsuario — carga, no encontrado y error", () => {
  const httpError = (status) => Object.assign(new Error("fallo"), { response: { status } });
  const sinAcciones = () => {
    expect(screen.queryByRole("button", { name: /Editar/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Restablecer contraseña/ })).not.toBeInTheDocument();
  };

  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: SUPERUSER });
  });

  it("mientras carga muestra el aviso bajo el encabezado y ninguna acción", () => {
    usuarioApi.getById.mockReturnValue(new Promise(() => {}));
    renderRuta(4);

    expect(screen.getByText("Detalle de usuario")).toBeInTheDocument();
    expect(screen.getByText("Cargando usuario...")).toBeInTheDocument();
    sinAcciones();
  });

  it("con 404 muestra 'Usuario no encontrado' y vuelve al listado, sin Reintentar", async () => {
    usuarioApi.getById.mockRejectedValue(httpError(404));
    renderRuta(99);

    expect(await screen.findByText("Usuario no encontrado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a usuarios" })).toHaveAttribute("href", "/usuarios");
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    sinAcciones();
  });

  it("con otro error ofrece Reintentar y al recuperarse muestra el usuario", async () => {
    usuarioApi.getById
      .mockRejectedValueOnce(httpError(500))
      .mockResolvedValue(mk(4, "ROLE_CHOFER"));
    const user = userEvent.setup();
    renderRuta(4);

    expect(await screen.findByText("No se pudo cargar el usuario")).toBeInTheDocument();
    expect(
      screen.getByText("No pudimos cargar el usuario. Probá de nuevo en unos minutos."),
    ).toBeInTheDocument();
    sinAcciones();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByTestId("detail-summary-card")).toHaveTextContent("Nom Ape4");
    expect(usuarioApi.getById).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: /Editar/ })).toBeInTheDocument();
  });

  it("el resumen tiene contacto, sucursal y fecha; las secciones, sólo datos personales y dirección", async () => {
    await renderDetalle(SUPERUSER, {
      ...mk(4, "ROLE_CHOFER"),
      prefijo: "351",
      telefono: "000001",
      sucursal: { nombre: "Centro" },
      fechaCreacion: "2026-01-02T10:00:00",
    });

    const resumen = screen.getByTestId("detail-summary-card");
    for (const texto of ["u4@shipgo.com", "351 000001", "Centro", "02/01/2026", "@u4", "Chofer"]) {
      expect(resumen).toHaveTextContent(texto);
    }
    expect(screen.getAllByText("Chofer")).toHaveLength(1);
    expect(screen.getByText("Información personal")).toBeInTheDocument();
    expect(screen.getByText("Dirección")).toBeInTheDocument();
    expect(screen.queryByText("Información laboral")).not.toBeInTheDocument();
    expect(screen.queryByText("Información de contacto")).not.toBeInTheDocument();
  });
});
