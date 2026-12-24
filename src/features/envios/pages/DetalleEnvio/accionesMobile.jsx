import { IconBan, IconBuildingStore, IconEdit, IconPrinter, IconTruckDelivery } from '@tabler/icons-react';

import { BUTTON_ACTION_TEXT_COLOR } from '@domain/estados';

// Mismo aspecto que "Entregar"/"Confirmar retiro" en el encabezado de escritorio (contraste AA).
const VERDE = { color: 'green', variant: 'light', c: BUTTON_ACTION_TEXT_COLOR.green };

/**
 * Acciones para la barra fija de mobile (mismo criterio que `DetalleViaje`).
 * La principal es la primera aplicable (Entregar / Confirmar retiro > Imprimir
 * etiqueta > Editar); el resto va al menú de tres puntos, con la destructiva al
 * final. Sin ninguna acción disponible no hay barra. Con `releyendo`, las
 * transiciones de estado quedan deshabilitadas.
 */
export const buildAccionesMobile = ({
  puedeEntregar,
  puedeRetirar,
  puedeImprimir,
  puedeEditar,
  onEntregar,
  onFalloEntrega,
  onConfirmarRetiro,
  onImprimir,
  onEditar,
  releyendo = false,
}) => {
  // Sin `c` mientras está deshabilitado, para que se vea como tal.
  const transicion = releyendo ? { ...VERDE, c: undefined, disabled: true } : VERDE;
  const lista = [];
  if (puedeEntregar) lista.push({ label: 'Entregar', icon: <IconTruckDelivery size={18} />, ...transicion, onClick: onEntregar });
  if (puedeRetirar) lista.push({ label: 'Confirmar retiro', icon: <IconBuildingStore size={18} />, ...transicion, onClick: onConfirmarRetiro });
  if (puedeImprimir) lista.push({ label: 'Imprimir etiqueta', icon: <IconPrinter size={18} />, onClick: onImprimir });
  if (puedeEditar) lista.push({ label: 'Editar', icon: <IconEdit size={18} />, onClick: onEditar });
  if (puedeEntregar) {
    lista.push({ label: 'Registrar entrega fallida', icon: <IconBan size={18} />, color: 'red', onClick: onFalloEntrega, dividerBefore: true, disabled: releyendo });
  }
  if (lista.length === 0) return null;
  const [primary, ...actions] = lista;
  return { primary, actions };
};
