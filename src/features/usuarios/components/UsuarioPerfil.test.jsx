import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "../../../test/renderWithProviders";
import UsuarioPerfil from "./UsuarioPerfil";

describe("UsuarioPerfil — usuario sin datos personales (SHG-FE-133)", () => {
  const usuario = {
    id: 8,
    username: "nico@x.com",
    email: "nico@x.com",
    authorities: [{ name: "ROLE_SUPERUSER" }],
    fechaCreacion: "2026-10-19T10:00:00",
  };

  it("no muestra 'undefined' y usa el username como título y '—' en los datos ausentes", () => {
    const { container } = renderWithProviders(<UsuarioPerfil usuario={usuario} />);

    expect(container.textContent).not.toMatch(/undefined|null/);
    expect(screen.getByRole("heading", { level: 3, name: "nico@x.com" })).toBeInTheDocument();
    // Teléfono, sucursal, nombre completo, documento, DNI, sexo, nacimiento, calle, localidad, provincia.
    expect(screen.getAllByText("—").length).toBe(10);
  });

  it("el avatar usa la inicial del username", () => {
    renderWithProviders(<UsuarioPerfil usuario={usuario} />);

    expect(screen.getByText("N")).toBeInTheDocument();
  });
});
