import { BUTTON_ACTION_TEXT_COLOR } from '@domain/estados';

const TEXTO_POR_COLOR = {
  ...BUTTON_ACTION_TEXT_COLOR,
  orange: 'var(--shg-badge-text-orange)',
};

/**
 * Color de texto con contraste AA (claro y oscuro) para una acción de menú
 * (`ActionMenu`, `RowActionsMenu`). Los tonos por defecto de Mantine para
 * `red`/`green`/`orange` no llegan a 4.5:1. `undefined` sin color o sin token.
 */
export const colorTextoAccion = (color) => TEXTO_POR_COLOR[color];
