import { Table } from '@mantine/core';
import { useLocation } from 'wouter';

// Controles propios de la fila: su click nunca dispara la navegación.
const SIN_NAVEGACION = 'a, button, input, label, [role="menuitem"], [data-sin-navegacion]';

/**
 * Fila de tabla que abre el detalle al hacer click con el mouse. No tiene `role`
 * ni `tabIndex`: la fila con checkbox y menú adentro no puede ser un botón
 * (axe `nested-interactive`). El acceso por teclado y lector de pantalla es el
 * `EnlaceFila` del identificador. Las celdas con controles llevan
 * `data-sin-navegacion` para que el aire alrededor tampoco navegue.
 *
 * @param {Object} props Props de `Table.Tr`, más:
 * @param {string} props.href Ruta del detalle (absoluta, con `~`).
 */
const FilaClickable = ({ href, children, ...props }) => {
  const [, navigate] = useLocation();

  const handleClick = (event) => {
    // Los menús en portal propagan el evento por el árbol de React, no por el DOM.
    if (!event.currentTarget.contains(event.target)) return;
    if (event.target.closest(SIN_NAVEGACION)) return;
    navigate(href);
  };

  return (
    <Table.Tr {...props} onClick={handleClick} style={{ cursor: 'pointer' }}>
      {children}
    </Table.Tr>
  );
};

export default FilaClickable;
