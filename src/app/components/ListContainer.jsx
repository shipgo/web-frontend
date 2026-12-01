import { Box, Card } from '@mantine/core';

import { useIsMobile } from '@hooks/useIsMobile';

/**
 * Contenedor de las filas de un listado: `Card` en escritorio (envuelve la tabla)
 * y sin tarjeta en mobile (las tarjetas van sueltas, a todo el ancho).
 *
 * @example
 * <ListContainer><ResponsiveList ...>{tabla}</ResponsiveList></ListContainer>
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.children Normalmente un `ResponsiveList`.
 */
const ListContainer = ({ children, ...rest }) => {
  const isMobile = useIsMobile();
  const Wrapper = isMobile ? Box : Card;

  return <Wrapper {...rest}>{children}</Wrapper>;
};

export default ListContainer;
