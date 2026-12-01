import { useQuery } from '@tanstack/react-query';

import { usuarioApi } from '@api';

/** Trae un usuario (`usuarioApi.getById`) para su detalle. */
export const useUsuarioDetalle = (id) => {
  const usuarioQuery = useQuery({
    queryKey: ['usuarios', 'detalle', id],
    queryFn: () => usuarioApi.getById(id),
    enabled: !!id,
    // Sin caché al salir: al volver de editar no se ve el dato anterior.
    gcTime: 0,
  });

  return { usuarioQuery };
};
