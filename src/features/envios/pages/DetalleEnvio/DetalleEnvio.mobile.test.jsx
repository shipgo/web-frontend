import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Route } from 'wouter';

import { renderWithProviders } from '../../../../test/renderWithProviders';

const mobile = { value: true };
vi.mock('@hooks/useIsMobile', () => ({
  useIsMobile: () => mobile.value,
  MOBILE_QUERY: '',
}));

vi.mock('@api', () => ({
  envioApi: {
    getById: vi.fn(),
    entregar: vi.fn(),
    falloEntrega: vi.fn(),
  },
}));

import { envioApi } from '@api';
import { useAuthStore, Usuario } from '@stores/auth.store';
import DetalleEnvio from './index';

const ENVIO = {
  id: 9,
  nombre: 'Juan',
  apellido: 'García',
  emailRemitente: 'remitente@test.com',
  estado: 'en_camino',
  codigoSeguimiento: 'ABC123XYZ',
  sucursalOrigen: { id: 2, nombre: 'Sucursal Norte' },
  destino: {
    id: 3,
    nombreCalle: 'Av. Colón',
    numeroCalle: '1234',
    localidad: { id: 5, nombre: 'Córdoba', provincia: { id: 2, nombre: 'Córdoba' } },
  },
  detalleEnvios: [{ id: 11, categoria: { id: 1, nombre: 'Documentación' }, descripcion: 'Sobre', peso: 0.5 }],
  historialEstado: [{ id: 1, estado: 'creado', fechaHoraInicio: '2026-09-01T08:00:00' }],
  detalleRecorridos: [],
};

describe('DetalleEnvio en mobile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mobile.value = true;
    envioApi.getById.mockResolvedValue(ENVIO);
    useAuthStore.setState({
      user: new Usuario({ id: 1, username: 'admin1', authorities: ['ROLE_ADMIN'] }),
      isAuthenticated: true,
    });
  });

  it('la acción principal "Entregar" va en la barra fija y la entrega fallida en su menú', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    const barra = await screen.findByTestId('sticky-action-bar');
    expect(barra).toHaveTextContent('Entregar');

    await user.click(screen.getByRole('button', { name: 'Más acciones' }));
    expect(await screen.findByRole('menuitem', { name: /Registrar entrega fallida/, hidden: true })).toBeInTheDocument();
  });

  it('"Imprimir etiqueta" va en el menú de la barra y el encabezado sólo ofrece Ayuda', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    await screen.findByTestId('sticky-action-bar');
    await user.click(screen.getByRole('button', { name: 'Más opciones' }));
    expect(await screen.findByRole('menuitem', { name: 'Ayuda', hidden: true })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Imprimir etiqueta', hidden: true })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Más acciones' }));
    expect(await screen.findByRole('menuitem', { name: 'Imprimir etiqueta', hidden: true })).toBeInTheDocument();
  });

  it('sin permiso de entrega, la acción neutra disponible es la principal de la barra', async () => {
    useAuthStore.setState({
      user: new Usuario({ id: 2, username: 'op', authorities: ['ROLE_OPERADOR'] }),
      isAuthenticated: true,
    });
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    const barra = await screen.findByTestId('sticky-action-bar');
    expect(barra).toHaveTextContent('Imprimir etiqueta');
    expect(barra).not.toHaveTextContent('Entregar');
  });

  it('mientras relee, "Entregar" y la entrega fallida de la barra quedan deshabilitadas', async () => {
    const user = userEvent.setup();
    envioApi.entregar.mockResolvedValue({});
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });
    const barra = await screen.findByTestId('sticky-action-bar');

    envioApi.getById.mockReturnValueOnce(new Promise(() => {}));
    await user.click(within(barra).getByRole('button', { name: 'Entregar' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/dni de quien recibe/i), '30111222');
    await user.click(within(dialog).getByRole('button', { name: 'Sí, entregar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(within(barra).getByRole('button', { name: 'Entregar' })).toBeDisabled();
    await user.click(within(barra).getByRole('button', { name: 'Más acciones' }));
    expect(
      await screen.findByRole('menuitem', { name: 'Registrar entrega fallida', hidden: true }),
    ).toHaveAttribute('data-disabled');
  });

  it('sin ninguna acción disponible no hay barra', async () => {
    envioApi.getById.mockResolvedValue({ ...ENVIO, estado: 'entregado', codigoSeguimiento: null, editable: false });
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    await screen.findByRole('button', { name: 'Paquetes' });
    expect(screen.queryByTestId('sticky-action-bar')).not.toBeInTheDocument();
  });

  it('las secciones son un acordeón con la primera abierta', async () => {
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    await screen.findByTestId('sticky-action-bar');
    const ubicacion = screen.getByRole('button', { name: 'Ubicación actual y seguimiento' });
    const paquetes = screen.getByRole('button', { name: 'Paquetes' });
    expect(ubicacion).toHaveAttribute('aria-expanded', 'true');
    expect(paquetes).toHaveAttribute('aria-expanded', 'false');
  });

  it('en escritorio no hay barra fija y "Entregar" está en el encabezado', async () => {
    mobile.value = false;
    renderWithProviders(<Route path="/envios/:id" component={DetalleEnvio} />, { route: '/envios/9' });

    expect(await screen.findByRole('button', { name: /^Entregar$/ })).toBeInTheDocument();
    expect(screen.queryByTestId('sticky-action-bar')).not.toBeInTheDocument();
  });
});
