import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Card } from "@mantine/core";

import { renderWithProviders } from "../../../../../test/renderWithProviders";
import HeaderEnviosEnViaje from "./HeaderEnviosEnViaje";

describe("HeaderEnviosEnViaje", () => {
  it("muestra el título y ningún campo sin efecto", () => {
    renderWithProviders(
      <Card>
        <HeaderEnviosEnViaje />
      </Card>,
    );

    expect(screen.getByRole("heading", { name: "Envíos seleccionados" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
