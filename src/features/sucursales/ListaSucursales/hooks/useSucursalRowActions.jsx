import { useLocation } from "wouter";

import { ACTIONS } from "../components/actions";
import { useDeleteSucursal } from "./useDeleteSucursal";

/**
 * Acciones de una sucursal, compartidas por la tabla y las tarjetas mobile.
 * @param {() => void} [onDeleted] Se llama después de eliminar.
 */
export const useSucursalRowActions = (onDeleted) => {
  const [, navigate] = useLocation();
  const { openDeleteModal } = useDeleteSucursal(onDeleted);

  const verDetalle = (sucursal) => navigate(`~/sucursales/${sucursal.id}`);

  const handlers = {
    "Ver detalles": verDetalle,
    Editar: (sucursal) => navigate(`~/sucursales/${sucursal.id}/editar`),
    Eliminar: openDeleteModal,
  };

  const getActions = (sucursal) =>
    ACTIONS.map(({ name, items }) => ({
      name,
      items: items.map((action) => ({ ...action, onClick: () => handlers[action.label](sucursal) })),
    }));

  return { getActions, verDetalle };
};
