import { describe, it, expect, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox, Table } from '@mantine/core';

import { renderWithProviders } from '../../test/renderWithProviders';
import EnlaceFila from './EnlaceFila';
import FilaClickable from './FilaClickable';
import RowActionsMenu from './RowActionsMenu';

const renderFila = () =>
  renderWithProviders(
    <Table>
      <Table.Tbody>
        <FilaClickable href="~/envios/7">
          <Table.Td data-sin-navegacion data-testid="celda-check">
            <Checkbox aria-label="Seleccionar" />
          </Table.Td>
          <Table.Td>
            <EnlaceFila href="~/envios/7" label="Ver detalle del envío ABC">ABC</EnlaceFila>
          </Table.Td>
          <Table.Td>Destino</Table.Td>
          <Table.Td>
            <RowActionsMenu actions={[{ label: 'Duplicar' }]} />
          </Table.Td>
        </FilaClickable>
      </Table.Tbody>
    </Table>,
  );

describe('FilaClickable + EnlaceFila', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('el click con el mouse en una celda navega', async () => {
    renderFila();
    await userEvent.click(screen.getByText('Destino'));
    expect(window.location.pathname).toBe('/envios/7');
  });

  it('la fila no es un botón y el enlace es el acceso por teclado', async () => {
    renderFila();
    const fila = screen.getByRole('row');
    expect(fila).not.toHaveAttribute('tabindex');

    const enlace = screen.getByRole('link', { name: 'Ver detalle del envío ABC' });
    expect(enlace).toHaveAttribute('href', '/envios/7');
    enlace.focus();
    await userEvent.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/envios/7');
  });

  it('el checkbox, su celda, el menú y sus opciones no navegan', async () => {
    renderFila();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Seleccionar' }));
    await userEvent.click(screen.getByTestId('celda-check'));
    await userEvent.click(screen.getByRole('button', { name: 'Más acciones' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Duplicar', hidden: true }));
    expect(window.location.pathname).toBe('/');
  });
});
