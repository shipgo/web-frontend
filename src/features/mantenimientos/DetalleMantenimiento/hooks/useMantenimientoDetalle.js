import { useQuery } from "@tanstack/react-query";

import { mantenimientoApi } from "../../api/mantenimientos.api";

/**
 * Un mantenimiento (`GET /api/mantenimiento/{id}`). Devuelve la query entera:
 * la pantalla resuelve carga, no encontrado (404) y error con "Reintentar".
 *
 * @param {string | number} id
 */
export const useMantenimientoDetalle = (id) =>
  useQuery({
    queryKey: ["mantenimientos", "detalle", id],
    queryFn: () => mantenimientoApi.getById(id),
    enabled: !!id,
    // Sin caché al salir: al volver de editar no se ve el dato anterior.
    gcTime: 0,
  });
