import { Button } from "@mantine/core";
import { useLocation } from "wouter";

import PageFooter from "@components/PageFooter";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";

import { useVehiculoFormContext } from "../context/VehiculoFormContext";

/**
 * Acciones del formulario de vehículos. Usa el `PageFooter` canónico
 * (`src/app/components`), que renderiza en el slot fijo `AppShell.footer` y le
 * avisa al layout que lo despliegue mientras esté montado (`SHG-FE-036`).
 * Antes era un `<Group>` inline porque el layout sólo mostraba el footer fijo
 * en `ROUTES_WITH_FOOTER = ['/viajes/crear', '/envios/crear']` — esa lista ya
 * no existe. Se conserva el confirm-al-cancelar si hay cambios sin guardar.
 */
const Footer = ({ isSubmitting, submitLabel = "Guardar cambios" }) => {
  const form = useVehiculoFormContext();
  const [, navigate] = useLocation();

  const confirmarSalida = useConfirmarSalida(() => navigate("~/vehiculos"));
  const handleCancel = () => confirmarSalida(form.isDirty());

  return (
    <PageFooter>
      <Button
        variant="light"
        color="red"
        disabled={isSubmitting}
        onClick={handleCancel}
      >
        Cancelar
      </Button>
      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </PageFooter>
  );
};

export default Footer;
