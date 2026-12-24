import { useEffect } from 'react';

/**
 * Vuelve a la última página con contenido si la actual quedó fuera de rango
 * (ej. se borró el único elemento de la última página).
 *
 * @param {Object} props
 * @param {number} [props.total] Total de resultados (`undefined` en la primera carga).
 * @param {number} props.page Página actual (desde 1).
 * @param {number} props.pageSize
 * @param {boolean} [props.isLoading] Mientras carga no se corrige.
 * @param {(page: number) => void} props.onPageChange
 */
export const usePaginaEnRango = ({ total, page, pageSize, isLoading, onPageChange }) => {
  useEffect(() => {
    if (isLoading || !(total > 0)) return;
    const totalPages = Math.ceil(total / pageSize);
    if (page > totalPages) onPageChange(totalPages);
  }, [total, page, pageSize, isLoading, onPageChange]);
};
