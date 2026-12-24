import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../../test/renderWithProviders";

const componentsRecibidos = [];

// react-virtuoso no renderiza filas en jsdom: render simple que registra `components`.
vi.mock("react-virtuoso", () => ({
  Virtuoso: ({ data = [], itemContent, components = {}, context }) => {
    componentsRecibidos.push(components);
    return (
      <ul>
        {data.map((item, index) => (
          <div key={item.id} role="presentation">
            {itemContent(index, item)}
          </div>
        ))}
        {components.Footer ? <components.Footer context={context} /> : null}
      </ul>
    );
  },
  GroupedVirtuoso: ({ groupCounts, itemContent, components = {} }) => {
    componentsRecibidos.push(components);
    return (
      <ul>
        {Array.from({ length: groupCounts[0] ?? 0 }, (_, index) => (
          <div key={index} role="presentation">
            {itemContent(index, 0)}
          </div>
        ))}
      </ul>
    );
  },
}));

import ListadoEnviosPendientes from "./ListadoEnviosPendientes";
import ListadoEnviosEnViaje from "./ListadoEnviosEnViaje";
import { FormProvider, useForm } from "../contexts/EnviosFormContext";

const ENVIO = { id: 200, codigoSeguimiento: "SHG-1", peso: 12, destino: { id: 5 } };
const OTRO = { ...ENVIO, id: 201, codigoSeguimiento: "SHG-2" };

let form;
const Harness = ({ children, enviosIncluidos = new Map() }) => {
  form = useForm({ initialValues: { enviosIncluidos } });
  return <FormProvider form={form}>{children}</FormProvider>;
};

describe("Listas de envíos de Crear viaje", () => {
  beforeEach(() => {
    componentsRecibidos.length = 0;
  });

  it("pendientes: se elige y se quita con teclado, sin cambiar `components` (FE-12, FE-24)", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Harness>
        <ListadoEnviosPendientes
          queryState={{ data: [ENVIO], isError: false, isPending: false, refetch: vi.fn() }}
          searchValue=""
        />
      </Harness>,
    );
    const fila = screen.getByRole("button", { name: /SHG-1/ });

    await user.tab();
    expect(fila).toHaveFocus();
    await user.keyboard(" ");
    expect(fila).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(fila).toHaveAttribute("aria-pressed", "false");

    expect(screen.getByText("No hay más envíos pendientes")).toBeInTheDocument();
    expect(componentsRecibidos.length).toBeGreaterThan(1);
    expect(new Set(componentsRecibidos).size).toBe(1);
  });

  it("en el viaje: \"Quitar envío\" es un botón que se activa con Enter (FE-38, FE-24)", async () => {
    const user = userEvent.setup();
    const incluidos = new Map([
      ["local_5", { packages: new Map([[200, ENVIO], [201, OTRO]]) }],
    ]);
    renderWithProviders(
      <Harness enviosIncluidos={incluidos}>
        <ListadoEnviosEnViaje
          filteredPackages={[ENVIO, OTRO]}
          groupCounts={[2]}
          groupLabels={["Calle 1"]}
        />
      </Harness>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Quitar envío SHG-1" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Quitar envío SHG-2" })).toBeInTheDocument();
    await user.keyboard("{Enter}");

    expect([...form.values.enviosIncluidos.get("local_5").packages.keys()]).toEqual([201]);
    expect(new Set(componentsRecibidos).size).toBe(1);
  });
});
