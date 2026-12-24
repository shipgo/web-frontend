import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';

import { useSeleccionFilas } from './useSeleccionFilas';

const FILAS = [{ id: 1 }, { id: 2 }, { id: 3 }];

const render = (options) =>
  renderHook(({ items }) => useSeleccionFilas(items, options), { initialProps: { items: FILAS } });

describe('useSeleccionFilas', () => {
  it('marca y desmarca una fila', () => {
    const { result } = render();

    act(() => result.current.onToggle(2));
    expect(result.current.seleccionados).toEqual([{ id: 2 }]);

    act(() => result.current.onToggle(2));
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('"seleccionar todas" completa una selección parcial y después la vacía', () => {
    const { result } = render();

    act(() => result.current.onToggle(1));
    act(() => result.current.onToggleAll());
    expect(result.current.seleccionados).toEqual(FILAS);

    act(() => result.current.onToggleAll());
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('nunca selecciona en bloque las filas no seleccionables', () => {
    const { result } = render({ isSelectable: (item) => item.id !== 2 });

    act(() => result.current.onToggleAll());
    expect([...result.current.selectedIds]).toEqual([1, 3]);
    act(() => result.current.onToggle(2));
    expect(result.current.seleccionados).toEqual([{ id: 1 }, { id: 3 }]);
  });

  it('se vacía cuando cambian las filas y con limpiar()', () => {
    const { result, rerender } = render();

    act(() => result.current.onToggleAll());
    rerender({ items: FILAS });
    expect(result.current.selectedIds.size).toBe(3);

    rerender({ items: [...FILAS] });
    expect(result.current.selectedIds.size).toBe(0);

    act(() => result.current.onToggle(1));
    act(() => result.current.limpiar());
    expect(result.current.selectedIds.size).toBe(0);
  });

  it('tolera la primera carga, sin filas', () => {
    const { result } = renderHook(() => useSeleccionFilas(undefined));

    act(() => result.current.onToggleAll());
    expect(result.current.selectedIds.size).toBe(0);
  });
});
