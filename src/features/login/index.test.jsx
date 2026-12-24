import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { notifications } from "@mantine/notifications";

import { renderWithProviders } from "../../test/renderWithProviders";

const mockLogin = vi.fn();
let mockUser = null;

vi.mock("@stores/auth.store", () => {
  const useAuthStore = () => ({ login: mockLogin });
  useAuthStore.getState = () => ({ user: mockUser });
  return { useAuthStore };
});

import LoginPage from "./index";

describe("LoginPage — captcha (SHG-FE-043)", () => {
  beforeEach(() => {
    mockLogin.mockReset();
    notifications.clean();
    mockUser = null;
    window.localStorage.clear();
    delete window.turnstile;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("con el captcha desactivado (default bajo Vitest) el submit manda un captchaToken en las credenciales", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue(true);
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalledTimes(1));
    const credentials = mockLogin.mock.calls[0][0];
    expect(credentials).toMatchObject({ username: "juan", password: "Shipgo123!" });
    expect(credentials.captchaToken).toEqual(expect.any(String));
    expect(credentials.captchaToken.length).toBeGreaterThan(0);
  });

  it("captcha activado: el submit queda deshabilitado hasta que el widget resuelve un token", async () => {
    vi.stubEnv("VITE_TURNSTILE_ENABLED", "true");
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "0xSITE-KEY");
    const render = vi.fn(() => "widget-1");
    window.turnstile = { render, remove: vi.fn(), reset: vi.fn() };

    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");

    await waitFor(() => expect(render).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeDisabled();

    // El widget resuelve: dispara el callback que le pasó `useCaptcha`.
    const { callback } = render.mock.calls[0][1];
    callback("cf-token-abc");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeEnabled(),
    );

    mockLogin.mockResolvedValue(true);
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    await waitFor(() =>
      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({ captchaToken: "cf-token-abc" }),
      ),
    );
  });

  it("«Crear una cuenta» es un botón con contorno que lleva a /registro", () => {
    renderWithProviders(<LoginPage />, { route: "/login" });

    expect(screen.getByRole("link", { name: "Crear una cuenta" })).toHaveAttribute(
      "href",
      "/registro",
    );
  });

  it("el pie tiene «Ayuda» (manual) y «Volver al inicio»", () => {
    renderWithProviders(<LoginPage />, { route: "/login" });

    expect(screen.getByRole("link", { name: "Ayuda" })).toHaveAttribute(
      "href",
      "https://shipgo.github.io/manual/",
    );
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });

  // --- SHG-FE-054: logo → landing / redirect post-login ---

  it("click en el logo sin sesión lleva siempre a la landing (/), incluso con ?redirect= en la URL", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />, { route: "/login?redirect=%2Fviajes%2F12" });

    await user.click(screen.getByRole("link", { name: /shipgo — inicio/i }));

    expect(window.location.pathname).toBe("/");
  });

  it("login exitoso con ?redirect= a una ruta interna válida navega ahí (no al home por rol)", async () => {
    const user = userEvent.setup();
    mockUser = { authorities: [{ name: "ROLE_ADMIN" }] };
    mockLogin.mockResolvedValue(true);
    renderWithProviders(<LoginPage />, { route: "/login?redirect=%2Fviajes%2F12" });

    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => expect(window.location.pathname).toBe("/viajes/12"));
  });

  it("login exitoso sin ?redirect= navega al home por rol (comportamiento sin cambios)", async () => {
    const user = userEvent.setup();
    mockUser = { authorities: [{ name: "ROLE_CUSTOMER" }] };
    mockLogin.mockResolvedValue(true);
    renderWithProviders(<LoginPage />, { route: "/login" });

    await user.type(screen.getByLabelText("Usuario"), "cliente");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => expect(window.location.pathname).toBe("/portal/envios"));
  });

  it("login exitoso con ?redirect= a una URL externa lo ignora (anti open-redirect) y cae al home por rol", async () => {
    const user = userEvent.setup();
    mockUser = { authorities: [{ name: "ROLE_ADMIN" }] };
    mockLogin.mockResolvedValue(true);
    renderWithProviders(<LoginPage />, {
      route: "/login?redirect=https%3A%2F%2Fevil.com",
    });

    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalledTimes(1));
    expect(window.location.pathname).toBe("/");
    expect(window.location.href).not.toContain("evil.com");
  });

  it('captcha rechazado por el backend ("captcha_invalid"): avisa y re-emite el challenge, sin mostrar "usuario/contraseña incorrectos"', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue({
      response: {
        status: 400,
        data: { statusCode: 400, message: "Verificación de seguridad inválida o faltante.", code: "captcha_invalid" },
      },
    });
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    expect(
      await screen.findByText(/no pudimos completar la verificación de seguridad/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/usuario y\/o contraseña incorrectos/i),
    ).not.toBeInTheDocument();
  });

  const submit = async (user) => {
    renderWithProviders(<LoginPage />);
    await user.type(screen.getByLabelText("Usuario"), "juan");
    await user.type(screen.getByLabelText("Contraseña"), "Shipgo123!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  };

  it("429 rate_limited: muestra «Demasiados intentos» con el mensaje del backend, no «incorrectos»", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue({
      response: {
        status: 429,
        data: { statusCode: 429, message: "Demasiados intentos. Probá de nuevo en unos minutos.", code: "rate_limited" },
      },
    });
    await submit(user);

    expect(await screen.findByText("Demasiados intentos")).toBeInTheDocument();
    expect(
      screen.getByText("Demasiados intentos. Probá de nuevo en unos minutos."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/usuario y\/o contraseña incorrectos/i),
    ).not.toBeInTheDocument();
  });

  it("401 sigue mostrando «Usuario y/o contraseña incorrectos»", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue({
      response: { status: 401, data: { message: "Bad credentials" } },
    });
    await submit(user);

    expect(
      await screen.findByText(/usuario y\/o contraseña incorrectos/i),
    ).toBeInTheDocument();
    expect(screen.queryByText("Demasiados intentos")).not.toBeInTheDocument();
  });

  it("401 de cuenta sin verificar sigue mostrando «Cuenta sin verificar»", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue({
      response: { status: 401, data: { message: "Tenés que verificar tu email" } },
    });
    await submit(user);

    expect(await screen.findByText("Cuenta sin verificar")).toBeInTheDocument();
  });

  it("el error de login se muestra dentro del formulario (role=alert), no como notificación flotante", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue({
      response: { status: 401, data: { message: "Bad credentials" } },
    });
    await submit(user);

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(/usuario y\/o contraseña incorrectos/i);
    expect(alerta.closest("form")).not.toBeNull();
  });

  it("el error se limpia al volver a enviar el formulario", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValueOnce({
      response: { status: 401, data: { message: "Bad credentials" } },
    });
    await submit(user);
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    mockLogin.mockResolvedValue(true);
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it.each([
    [
      "error de red",
      { isAxiosError: true, code: "ERR_NETWORK", message: "Network Error" },
      "No pudimos conectar con el servidor. Revisá tu conexión e intentá otra vez.",
    ],
    [
      "500",
      { response: { status: 500, data: { statusCode: 500, message: "NPE" } } },
      "Algo salió mal. Probá de nuevo en unos minutos.",
    ],
  ])("%s: no culpa a la contraseña", async (_, error, mensaje) => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(error);
    await submit(user);

    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("No pudimos iniciar sesión");
    expect(alerta).toHaveTextContent(mensaje);
    expect(screen.queryByText(/usuario y\/o contraseña incorrectos/i)).not.toBeInTheDocument();
  });

  it("con Tab se sale de usuario y contraseña (sin trampa de foco)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    expect(screen.getByLabelText("Usuario")).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText("Contraseña")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("switch", { name: "Recordame" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Olvidé mi contraseña" })).toHaveFocus();
  });
});
