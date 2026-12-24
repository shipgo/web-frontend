import {
  Accordion,
  Anchor,
  Card,
  createTheme,
  TextInput,
  Select,
  MultiSelect,
  NumberInput,
  Tooltip,
  Modal,
  Textarea,
  NumberFormatter,
  Loader,
  Pagination,
  PasswordInput,
} from "@mantine/core";

import { COLOR_PALETTE } from "@constants/colorPalette";

export const THEME = createTheme({
  colors: { colorPalette: COLOR_PALETTE },
  primaryShade: 9,
  primaryColor: "colorPalette",
  cursorType: "pointer",
  defaultRadius: "md",
  components: {
    // `separated`: Mantine deja el ítem cerrado sin borde y con el gris del fondo (parece
    // texto suelto). La clase le da fondo y borde de tarjeta (ver `styles/global.css`).
    Accordion: Accordion.extend({
      classNames: (_theme, props) =>
        props.variant === "separated" ? { item: "shg-accordion-item" } : {},
    }),
    Anchor: Anchor.extend({
      defaultProps: {
        underline: "never",
      },
    }),
    Card: Card.extend({
      defaultProps: {
        shadow: "xs",
        padding: "lg",
      },
    }),
    // Switch: Switch.extend({
    //   defaultProps: {
    //     size: "md",
    //   },
    // }),
    Select: Select.extend({
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      // Sin `aria-label` propio, el botón de limpiar de un `Select` clearable
      // queda sin nombre accesible (axe-core `button-name`, crítico —
      // SHG-FE-041). Default global: cualquier `Select` puede pisarlo con su
      // propio `clearButtonProps` si el label no aplica.
      defaultProps: {
        clearButtonProps: { "aria-label": "Limpiar selección" },
      },
    }),
    MultiSelect: MultiSelect.extend({
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
    }),
    NumberInput: NumberInput.extend({
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      defaultProps: {
        autoCorrect: "off",
        autoComplete: "off",
      },
    }),
    Textarea: Textarea.extend({
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      defaultProps: {
        // size: "md",
        autoCorrect: "off",
        autoComplete: "off",
      },
    }),
    TextInput: TextInput.extend({
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      defaultProps: {
        // size: "md",
        autoCorrect: "off",
        autoComplete: "off",
      },
    }),
    // Button: Button.extend({
    //   defaultProps: {
    //     size: "md",
    //   },
    // }),
    // Objetos literales en vez de `X.extend(...)` (que sólo devuelve el objeto):
    // importar `BarChart` o `@mantine/dates` acá mete recharts y los selectores
    // de fecha en el chunk de entrada.
    BarChart: {
      defaultProps: {
        barProps: { radius: 10 },
      },
    },
    Loader: Loader.extend({
      defaultProps: {
        type: "bars",
      },
    }),
    // Mantine no le pone `aria-label` propio a los controles prev/next/first/
    // last de `Pagination` — quedan como botones sin nombre accesible
    // (axe-core `button-name`, crítico, en cada listado con paginación:
    // envíos, viajes, y el resto de las listas que usan `<Pagination>` sin
    // pasarle nada — ver SHG-FE-041). Default global en vez de repetirlo en
    // cada página.
    Pagination: Pagination.extend({
      defaultProps: {
        getControlProps: (control) => {
          const labels = {
            first: "Primera página",
            previous: "Página anterior",
            next: "Página siguiente",
            last: "Última página",
          };
          return labels[control] ? { "aria-label": labels[control] } : {};
        },
      },
    }),
    NumberFormatter: NumberFormatter.extend({
      defaultProps: {
        thousandSeparator: ".",
        decimalScale: 2,
        decimalSeparator: ",",
      },
    }),
    Modal: Modal.extend({
      defaultProps: {
        centered: true,
        padding: "lg",
        // Sin nombre propio, la X de cierre queda como botón sin texto
        // (axe-core `button-name`). Cubre también los de `@mantine/modals`.
        closeButtonProps: { "aria-label": "Cerrar" },
      },
    }),
    // Mantine pone "Toggle password visibility" (inglés) por defecto.
    PasswordInput: PasswordInput.extend({
      defaultProps: {
        visibilityToggleButtonProps: { "aria-label": "Mostrar contraseña" },
      },
    }),
    Tooltip: Tooltip.extend({
      defaultProps: {
        withArrow: true,
      },
    }),
    DateTimePicker: {
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      defaultProps: {
        valueFormat: "DD/MM/YYYY",
        // size: "md",
      },
    },
    DatePickerInput: {
      styles: {
        label: {
          marginBlockEnd: "0.5rem",
        },
      },
      defaultProps: {
        valueFormat: "DD/MM/YYYY",
        // size: "md",
        // Mismo motivo que en `Select` — botón de limpiar sin nombre
        // accesible (axe-core `button-name`, crítico — SHG-FE-041).
        clearButtonProps: { "aria-label": "Limpiar rango de fechas" },
      },
    },
  },
});
