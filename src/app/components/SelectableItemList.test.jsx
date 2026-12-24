import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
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

describe('SelectableItemList (FE-12: teclado)', () => {
  const Lista = ({ onClick }) => {
    const [selected, setSelected] = useState(false);
    return (
      <MantineProvider>
        <ul>
          <SelectableItemList disabled selected={false} onClick={onClick}>
            <span>No disponible</span>
          </SelectableItemList>
          <SelectableItemList
            selected={selected}
            onClick={() => {
              onClick();
              setSelected((v) => !v);
            }}
          >
            <span>Envío 1</span>
          </SelectableItemList>
        </ul>
      </MantineProvider>
    );
  };

  it('con Tab y Espacio se elige y se quita; Enter también; el deshabilitado no recibe foco', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Lista onClick={onClick} />);
    const boton = screen.getByRole('button', { name: 'Envío 1' });

    await user.tab();
    expect(boton).toHaveFocus();
    expect(boton).toHaveAttribute('aria-pressed', 'false');

    await user.keyboard(' ');
    expect(boton).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard(' ');
    expect(boton).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    expect(boton).toHaveAttribute('aria-pressed', 'true');
    expect(onClick).toHaveBeenCalledTimes(3);

    expect(screen.getByRole('button', { name: 'No disponible' })).toBeDisabled();
  });

  it('un click de mouse en la fila sigue alternando una sola vez', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Lista onClick={onClick} />);

    await user.click(screen.getByText('Envío 1').closest('li'));
    await user.click(screen.getByText('Envío 1'));

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('un ítem `removable` no agrega un botón de fila', () => {
    render(
      <MantineProvider>
        <ul>
          <SelectableItemList removable>
            <span>Envío 1</span>
          </SelectableItemList>
        </ul>
      </MantineProvider>,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('sin violaciones de axe', async () => {
    const { container } = render(<Lista onClick={() => {}} />);

    const { violations } = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });

    expect(violations).toEqual([]);
  });
});
