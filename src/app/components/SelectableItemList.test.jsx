import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import SelectableItemList from './SelectableItemList';

// Simula el sistema operativo en modo oscuro/claro (lo que lee Mantine en "auto").
const simularSistema = (dark) => {
  window.matchMedia = vi.fn((query) => ({
    matches: dark && query.includes('dark'),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
};

const renderLista = (props) =>
  render(
    <MantineProvider defaultColorScheme="auto">
      <ul>
        <SelectableItemList selected {...props}>
          <span>Envío 1</span>
        </SelectableItemList>
      </ul>
    </MantineProvider>,
  );

describe('SelectableItemList (FE-15: tema automático)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('con el tema en automático y el sistema en oscuro, la fila elegida usa el fondo oscuro (dark.8)', () => {
    simularSistema(true);
    renderLista();

    const item = screen.getByText('Envío 1').closest('li');
    expect(getComputedStyle(item).backgroundColor).not.toBe('');
    expect(item.className + item.getAttribute('style')).toMatch(/dark-8|dark\.8/);
  });

  it('con el tema en automático y el sistema en claro, usa el fondo claro (gray.1)', () => {
    simularSistema(false);
    renderLista();

    const item = screen.getByText('Envío 1').closest('li');
    expect(item.className + item.getAttribute('style')).toMatch(/gray-1|gray\.1/);
  });
});
