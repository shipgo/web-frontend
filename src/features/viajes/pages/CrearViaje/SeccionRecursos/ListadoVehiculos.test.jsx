import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithProviders } from "../../../../../test/renderWithProviders";

const mockDisponibles = vi.fn();
const mockEnMantenimiento = vi.fn();

vi.mock("../hooks/useGetVehiculosDisponibles", () => ({
  useGetVehiculosDisponibles: (...args) => mockDisponibles(...args),
}));
vi.mock("../hooks/useGetVehiculosEnMantenimiento", () => ({
  useGetVehiculosEnMantenimiento: (...args) => mockEnMantenimiento(...args),
}));
const componentsRecibidos = [];
// react-virtuoso no renderiza filas en jsdom (mide alturas reales): se
// reemplaza por un render simple y síncrono, igual que en `CrearViaje/index.test.jsx`.
vi.mock("react-virtuoso", () => ({
  Virtuoso: ({ data = [], itemContent, components = {}, context }) => {
    componentsRecibidos.push(components);
    if (data.length === 0 && components.EmptyPlaceholder) {
      return <components.EmptyPlaceholder context={context} />;
    }
    return (
      <div>
        {data.map((item, index) => (
          <div key={item?.id ?? index}>{itemContent(index, item)}</div>
        ))}
        {components.Footer ? <components.Footer context={context} /> : null}
      </div>
    );
  },
  GroupedVirtuoso: () => null,
}));
// Para poder probar el layout mobile (jsdom no resuelve media queries).
const mobile = { value: false };
vi.mock("@hooks/useIsMobile", () => ({
  useIsMobile: () => mobile.value,
  MOBILE_QUERY: "",
}));
vi.mock("../hooks/useDisponibilidadParams", () => ({
  useDisponibilidadParams: () => ({
    desde: "2026-08-01T09:00:00",
    hasta: "2026-08-01T17:00:00",
  }),
}));

import ListadoVehiculos from "./ListadoVehiculos";
import { FormProvider, useForm } from "../contexts/EnviosFormContext";

const KANGOO = {
  id: 1,
  patente: "AA111AA",
  pesoMaximo: 800,
  modelo: { nombre: "Kangoo", marca: { nombre: "Citroën" } },
};
const HILUX = {
  id: 2,
  patente: "BB222BB",
  pesoMaximo: 3000,
  modelo: { nombre: "Hilux", marca: { nombre: "Toyota" } },
};

const consulta = (data) => ({
  data,
  isError: false,
  isFetching: false,
  refetch: vi.fn(),
});

const Harness = () => {
  const form = useForm({ initialValues: { vehiculo: null, enviosIncluidos: new Map() } });
  return (
    <FormProvider form={form}>
      <ListadoVehiculos />
    </FormProvider>
  );
};

describe("ListadoVehiculos — buscador sin acentos (SHG-FE-139)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDisponibles.mockReturnValue(consulta([KANGOO, HILUX]));
    mockEnMantenimiento.mockReturnValue(consulta([]));
  });

  it.each(["citroen", "CITROËN"])("buscar %s encuentra la Kangoo (marca Citroën) y oculta la Hilux", async (texto) => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);

    expect(await screen.findByText(/AA111AA/)).toBeInTheDocument();
    expect(screen.getByText(/BB222BB/)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Buscá por patente o modelo..."), texto);

    // El buscador tiene debounce: la Hilux desaparece recién cuando se aplica.
    await waitFor(() => expect(screen.queryByText(/BB222BB/)).not.toBeInTheDocument());
    expect(screen.getByText(/AA111AA/)).toBeInTheDocument();
  });
});

describe("ListadoVehiculos — vehículo elegido", () => {
  let form;
  const HarnessElegido = () => {
    form = useForm({ initialValues: { vehiculo: KANGOO, enviosIncluidos: new Map() } });
    return (
      <FormProvider form={form}>
        <ListadoVehiculos />
      </FormProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mobile.value = false;
    mockDisponibles.mockReturnValue(consulta([KANGOO, HILUX]));
    mockEnMantenimiento.mockReturnValue(consulta([]));
  });

  it("buscar otro texto no borra la selección", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HarnessElegido />);

    const buscador = screen.getByPlaceholderText("Buscá por patente o modelo...");
    await user.type(buscador, "hilux");
    await waitFor(() => expect(screen.queryByText(/AA111AA/)).not.toBeInTheDocument());
    // Se vuelve a ver la Kangoo: para entonces ya corrieron los efectos del filtrado.
    await user.clear(buscador);
    expect(await screen.findByText(/AA111AA/)).toBeInTheDocument();

    expect(form.values.vehiculo).toEqual(KANGOO);
  });

  it("si deja de venir entre los disponibles, se limpia (recién al terminar la carga)", async () => {
    const user = userEvent.setup();
    mockDisponibles.mockReturnValue(consulta([HILUX]));
    mockEnMantenimiento.mockReturnValue({ ...consulta([]), isFetching: true });
    renderWithProviders(<HarnessElegido />);

    expect(form.values.vehiculo).toEqual(KANGOO);

    // Termina la carga sin que cambie la lista de disponibles.
    mockEnMantenimiento.mockReturnValue(consulta([]));
    await user.type(screen.getByPlaceholderText("Buscá por patente o modelo..."), "h");
    await waitFor(() => expect(form.values.vehiculo).toBeNull());
  });
});

describe("ListadoVehiculos — alto de la tarjeta en mobile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mobile.value = false;
    mockDisponibles.mockReturnValue(consulta([KANGOO]));
    mockEnMantenimiento.mockReturnValue(consulta([]));
  });

  const tarjeta = () => screen.getByText("Vehículos disponibles").closest(".mantine-Card-root");

  it("mobile: la tarjeta no usa flex=1 (en una columna ignoraba su alto y la lista medía 0)", async () => {
    mobile.value = true;
    renderWithProviders(<Harness />);
    await screen.findByText(/AA111AA/);

    expect(tarjeta()).toHaveStyle({ flex: "none" });
  });

  it("escritorio: sigue repartiendo el ancho con flex=1", async () => {
    renderWithProviders(<Harness />);
    await screen.findByText(/AA111AA/);

    expect(tarjeta()).not.toHaveStyle({ flex: "none" });
  });

  it("un vehículo en mantenimiento muestra el motivo completo, que puede partirse en dos líneas", async () => {
    mobile.value = true;
    mockEnMantenimiento.mockReturnValue(
      consulta([{ ...HILUX, mantenimiento: { fechaHoraFin: "2026-08-12T08:00:00" } }]),
    );
    renderWithProviders(<Harness />);

    const motivo = await screen.findByText(/en mantenimiento hasta/i);
    expect(motivo.closest(".mantine-Badge-root")).toHaveStyle({ whiteSpace: "normal" });
  });
});

describe("ListadoVehiculos — teclado (FE-12) y Virtuoso (FE-24)", () => {
  let form;
  const HarnessTeclado = () => {
    form = useForm({ initialValues: { vehiculo: null, enviosIncluidos: new Map() } });
    return (
      <FormProvider form={form}>
        <ListadoVehiculos />
      </FormProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    componentsRecibidos.length = 0;
    mobile.value = false;
    mockDisponibles.mockReturnValue(consulta([KANGOO]));
    mockEnMantenimiento.mockReturnValue(
      consulta([{ ...HILUX, mantenimiento: { fechaHoraFin: "2026-08-12T08:00:00" } }]),
    );
  });

  it("se elige el vehículo con Espacio y el que está en mantenimiento no recibe foco", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HarnessTeclado />);
    const kangoo = await screen.findByRole("button", { name: /AA111AA/ });

    kangoo.focus();
    await user.keyboard(" ");

    expect(form.values.vehiculo).toEqual(KANGOO);
    expect(kangoo).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /BB222BB/ })).toBeDisabled();
  });

  it("pasa siempre el mismo objeto `components` a Virtuoso", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HarnessTeclado />);
    await user.click(await screen.findByText(/AA111AA/));

    expect(componentsRecibidos.length).toBeGreaterThan(1);
    expect(new Set(componentsRecibidos).size).toBe(1);
  });
});
