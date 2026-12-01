import { Stack, Tabs } from "@mantine/core";
import { IconFileTypeCsv, IconPlus } from "@tabler/icons-react";
import { Link, useLocation } from "wouter";

import PageHeader from "@components/PageHeader";
import { useIsMobile } from "@hooks/useIsMobile";

const TABS = [
  { value: "marcas", label: "Marcas" },
  { value: "modelos", label: "Modelos" },
];

/**
 * Header compartido de `ListaMarcas`/`ListaModelos`: el `PageHeader` canónico
 * con el botón de alta y exportación y, debajo, las tabs para alternar entre
 * ambos catálogos (mismo router anidado, `/catalogo-vehiculos`). Evita duplicar la navegación
 * entre las dos pantallas de listado — ver nota de alcance en
 * `planning/tasks/SHG-FE-059.md` sobre por qué Marca y Modelo comparten
 * feature en vez de vivir en dos secciones de nav separadas.
 *
 * @param {Object} props
 * @param {'marcas'|'modelos'} props.active
 * @param {string} props.title
 * @param {string} props.subtitle
 * @param {string} props.createLabel
 * @param {string} props.createHref - relativo al nest `/catalogo-vehiculos`.
 * @param {() => void} [props.onExportCsv] - callback para exportar a CSV.
 * @param {boolean} [props.isExporting] - si está exportando.
 * @param {boolean} [props.exportDisabled] - si el botón de exportar está deshabilitado.
 */
const CatalogoVehiculosHeader = ({
  active,
  title,
  subtitle,
  createLabel,
  createHref,
  onExportCsv,
  isExporting,
  exportDisabled,
}) => {
  const [, navigate] = useLocation();
  const isMobile = useIsMobile();

  const secondaryActions = onExportCsv
    ? [
        {
          label: "Exportar CSV",
          icon: <IconFileTypeCsv size={18} />,
          onClick: onExportCsv,
          loading: isExporting,
          disabled: exportDisabled,
        },
      ]
    : [];

  return (
    <Stack gap="md">
      <PageHeader
        title={title}
        subtitle={subtitle}
        primaryAction={{
          label: createLabel,
          icon: <IconPlus />,
          component: Link,
          to: createHref,
        }}
        secondaryActions={secondaryActions}
      />

      <Tabs
        value={active}
        onChange={(value) => navigate(`/${value}`)}
      >
        <Tabs.List grow={isMobile}>
          {TABS.map((tab) => (
            <Tabs.Tab key={tab.value} value={tab.value} mih={isMobile ? 44 : undefined}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
    </Stack>
  );
};

export default CatalogoVehiculosHeader;
