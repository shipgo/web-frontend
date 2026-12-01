import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '../../../test/renderWithProviders';

vi.mock('@hooks/useIsMobile', () => ({ useIsMobile: () => true, MOBILE_QUERY: '' }));

vi.mock('@api/usuario.api', () => ({
  usuarioApi: { get: vi.fn(), delete: vi.fn() },
  authorityApi: { getAll: vi.fn().mockResolvedValue([]) },
}));

import { usuarioApi } from '@api/usuario.api';
import { useAuthStore } from '@stores/auth.store';
import ListaUsuarios from './index';

const OTRO = {
  id: 2,
  nombre: 'Otra',
  apellido: 'Persona',
  username: 'otra',
  email: 'otra@shipgo.com',
  authorities: ['ROLE_CHOFER'],
  sucursal: { nombre: 'Centro' },
};

describe('ListaUsuarios en mobile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: { id: 1, username: 'yo', authorities: ['ROLE_SUPERUSER'] } });
    usuarioApi.get.mockResolvedValue({ content: [OTRO], totalElements: 1, totalPages: 1 });
  });

  it('muestra tarjetas en vez de tabla y el botón de filtros', async () => {
    renderWithProviders(<ListaUsuarios />);

    expect(await screen.findByText('Otra Persona')).toBeInTheDocument();
    expect(screen.getAllByTestId('list-card')).toHaveLength(1);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('Centro')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Filtros/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Crear usuario' })).toBeInTheDocument();
  });

  it('la selección por tarjeta habilita el banner de selección', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ListaUsuarios />);

    await user.click(await screen.findByRole('checkbox', { name: 'Seleccionar usuario otra' }));
    expect(await screen.findByText('1 usuario seleccionado')).toBeInTheDocument();
  });

  it('abre la hoja de filtros con los campos secundarios', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ListaUsuarios />);

    await user.click(await screen.findByRole('button', { name: /Filtros/ }));
    expect(await screen.findByText('Localidad')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeInTheDocument();
  });

  it('la tarjeta muestra la fecha de registro y todos los roles, y abre el detalle', async () => {
    usuarioApi.get.mockResolvedValue({
      content: [{ ...OTRO, authorities: ['ROLE_CHOFER', 'ROLE_CARGA'], fechaCreacion: '2026-01-04T10:00:00' }],
      totalElements: 1,
    });
    const user = userEvent.setup();
    renderWithProviders(<ListaUsuarios />);

    expect(await screen.findByText(/^Registrado el 04\/01\/2026 · /)).toBeInTheDocument();
    expect(screen.getByText('Chofer')).toBeInTheDocument();
    expect(screen.getByText('Operario de carga')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Seleccionar usuario otra' }));
    expect(window.location.pathname).toBe('/');

    await user.click(screen.getByText('Otra Persona'));
    expect(window.location.pathname).toBe('/usuarios/2');
  });

  it('sin fecha no hay pie, y la propia tarjeta tiene el checkbox deshabilitado', async () => {
    usuarioApi.get.mockResolvedValue({ content: [{ ...OTRO, id: 1 }], totalElements: 1 });
    renderWithProviders(<ListaUsuarios />);

    expect(
      await screen.findByRole('checkbox', { name: 'No podés seleccionar tu propio usuario' }),
    ).toBeDisabled();
    expect(screen.queryByText(/Registrado el/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actualizar' })).toBeInTheDocument();
  });
});
