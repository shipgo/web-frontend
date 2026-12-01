import { Chip } from '@mantine/core';

import { useIsMobile } from '@hooks/useIsMobile';

// Alto táctil: va en `styles` porque `--chip-size` sólo admite los tamaños de Mantine (máx. 40 px).
const MOBILE_STYLES = { label: { height: 44 } };
// En la fila con scroll horizontal de `FilterSheet` los chips no se achican.
const MOBILE_WRAPPER = { style: { flexShrink: 0 } };

/**
 * Chip de filtro rápido: `variant="light"`; en mobile `size="md"` y 44 px de alto.
 *
 * @example
 * <QuickFilterChip checked={activo} onChange={alternar} disabled={cargando}>Choferes</QuickFilterChip>
 *
 * @param {import('@mantine/core').ChipProps & {children: import('react').ReactNode}} props
 *   Todas las props de `Chip` (`checked`, `onChange`, `disabled`, ...).
 */
const QuickFilterChip = ({ children, ...rest }) => {
  const isMobile = useIsMobile();

  return (
    <Chip
      variant="light"
      size={isMobile ? 'md' : undefined}
      styles={isMobile ? MOBILE_STYLES : undefined}
      wrapperProps={isMobile ? MOBILE_WRAPPER : undefined}
      {...rest}
    >
      {children}
    </Chip>
  );
};

export default QuickFilterChip;
