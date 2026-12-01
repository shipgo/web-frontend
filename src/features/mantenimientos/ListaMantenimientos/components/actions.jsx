import { IconEdit, IconFileDescription, IconTrash } from "@tabler/icons-react";

export const getActionsForRow = ({ onVerDetalles, onEditar, onEliminar }) => [
  { icon: <IconFileDescription size={18} />, label: "Ver detalles", onClick: onVerDetalles },
  { icon: <IconEdit size={18} />, label: "Editar", onClick: onEditar },
  {
    icon: <IconTrash size={18} />,
    label: "Eliminar",
    color: "red",
    dividerBefore: true,
    onClick: onEliminar,
  },
];

export const marcaModelo = (vehiculo) => {
  if (!vehiculo) return null;
  const marca = vehiculo.modelo?.marca?.nombre ?? "";
  const modelo = vehiculo.modelo?.nombre ?? "";
  return `${marca} ${modelo}`.trim() || null;
};

/** Nombre accesible del checkbox de selección (tabla y tarjeta). */
export const etiquetaSeleccion = (item) => `Seleccionar mantenimiento ${item.id}`;
