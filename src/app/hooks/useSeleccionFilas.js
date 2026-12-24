import { useState } from 'react';

const SIN_FILAS = [];

/**
 * Selección de filas (checkboxes) de un listado. Se vacía cada vez que cambian
 * las filas (página, filtro o recarga con datos nuevos).
 *
 * @example
 * const { selectedIds, onToggle, onToggleAll, seleccionados, limpiar } = useSeleccionFilas(data.results);
 *
 * @param {Array<{id: any}>} [items] Filas visibles. La referencia tiene que ser estable
 *   entre renders (la de TanStack Query lo es).
 * @param {Object} [options]
 * @param {(item: any) => boolean} [options.isSelectable] Filas que se pueden seleccionar.
 * @returns {{ selectedIds: Set<any>, seleccionados: any[], onToggle: (id: any) => void,
 *   onToggleAll: () => void, limpiar: () => void }}
 */
export const useSeleccionFilas = (items, { isSelectable } = {}) => {
  const [seleccion, setSeleccion] = useState(() => ({ items, ids: new Set() }));

  // Ajuste durante el render (en vez de un efecto): filas nuevas, selección vacía.
  if (seleccion.items !== items) {
    setSeleccion({ items, ids: new Set() });
  }

  const selectedIds = seleccion.ids;
  const seleccionables = (items ?? SIN_FILAS).filter((item) => !isSelectable || isSelectable(item));

  const actualizar = (cambiar) =>
    setSeleccion((previa) => {
      const ids = new Set(previa.ids);
      cambiar(ids);
      return { ...previa, ids };
    });

  const onToggle = (id) => actualizar((ids) => (ids.has(id) ? ids.delete(id) : ids.add(id)));

  const onToggleAll = () =>
    actualizar((ids) => {
      const todas = seleccionables.every((item) => ids.has(item.id));
      seleccionables.forEach((item) => (todas ? ids.delete(item.id) : ids.add(item.id)));
    });

  const limpiar = () => actualizar((ids) => ids.clear());

  const seleccionados = seleccionables.filter((item) => selectedIds.has(item.id));

  return { selectedIds, seleccionados, onToggle, onToggleAll, limpiar };
};
