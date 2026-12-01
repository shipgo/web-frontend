import { Anchor } from '@mantine/core';
import { Link } from 'wouter';

import classes from './EnlaceFila.module.css';

/**
 * Enlace al detalle sobre el identificador de una `FilaClickable`. Hereda la
 * tipografía y el color del texto que lo contiene; se subraya con hover o foco.
 *
 * @param {Object} props
 * @param {string} props.href Ruta del detalle (absoluta, con `~`).
 * @param {string} props.label Nombre accesible (ej. "Ver detalle del viaje 42").
 * @param {import('react').ReactNode} props.children Identificador visible.
 */
const EnlaceFila = ({ href, label, children }) => (
  <Anchor
    component={Link}
    to={href}
    aria-label={label}
    className={classes.enlace}
    inherit
    c="inherit"
    underline="hover"
  >
    {children}
  </Anchor>
);

export default EnlaceFila;
