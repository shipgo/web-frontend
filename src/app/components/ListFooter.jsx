import { Flex, Pagination, Text } from '@mantine/core';

import { useIsMobile } from '@hooks/useIsMobile';
import { usePaginaEnRango } from '@hooks/usePaginaEnRango';
import ResultsCounter from './ResultsCounter';

/**
 * Pie de un listado paginado.
 * - Escritorio: paginado a la izquierda (deshabilitado con una sola página) y
 *   "Mostrando 1 - 10 de 26 resultados" a la derecha.
 * - Mobile: `ResultsCounter` (paginado en su fila; contador y "Actualizar" debajo).
 *
 * @example
 * <ListFooter total={data.total} page={page} pageSize={PAGE_LIMIT} onPageChange={setPage}
 *   onRefresh={refetch} isLoading={isLoading} />
 *
 * @param {Object} props
 * @param {number} [props.total] Total de resultados (`undefined` en la primera carga).
 * @param {number} props.page Página actual (desde 1).
 * @param {number} [props.pageSize] Filas por página (default 10).
 * @param {(page: number) => void} props.onPageChange
 * @param {() => void} [props.onRefresh] Botón "Actualizar" (sólo mobile).
 * @param {boolean} [props.isLoading] Carga en curso: esqueleto del contador en la primera carga (mobile)
 *   y no se corrige una página fuera de rango.
 */
const ListFooter = ({ total, page, pageSize = 10, onPageChange, onRefresh, isLoading }) => {
  const isMobile = useIsMobile();
  const totalPages = Math.ceil(total / pageSize) || 1;
  usePaginaEnRango({ total, page, pageSize, isLoading, onPageChange });

  if (isMobile) {
    return (
      <ResultsCounter
        amount={total}
        limit={pageSize}
        currentPage={page}
        isLoading={isLoading}
        onPageChange={onPageChange}
        totalPages={totalPages}
        onRefresh={onRefresh}
      />
    );
  }

  return (
    <Flex align="center">
      <Pagination
        value={page}
        onChange={onPageChange}
        total={totalPages}
        disabled={!(total > pageSize)}
      />
      <Text c="dimmed" ml="auto">
        {total > 0
          ? `Mostrando ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, total)} de ${total} resultados`
          : '0 resultados'}
      </Text>
    </Flex>
  );
};

export default ListFooter;
