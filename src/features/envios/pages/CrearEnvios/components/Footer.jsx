import { Badge, Button } from "@mantine/core";
import { useLocation } from "wouter";

import PageFooter from "@components/PageFooter";
import { formatPeso } from "@domain/format";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";

import { useEnvioFormContext } from "../contexts/CrearEnvioContext";

const Footer = ({
  onSubmit,
  isSubmitting,
  submitLabel = "Registrar envío",
  disableSubmit = false,
}) => {
  const form = useEnvioFormContext();
  const [, navigate] = useLocation();
  const { nombre, apellido, detalleEnvios } = form.values;

  const confirmarSalida = useConfirmarSalida(() => navigate("~/envios"));
  const handleCancel = () => confirmarSalida(form.isDirty());

  const nombreDestinatario = `${nombre ?? ""} ${apellido ?? ""}`.trim();
  const totalBultos = detalleEnvios.length;
  const totalPeso = detalleEnvios.reduce(
    (sum, p) => sum + (Number(p.peso) || 0),
    0,
  );

  return (
    <PageFooter>
      {nombreDestinatario && (
        <Badge variant="dot" color="blue" visibleFrom="sm">
          {nombreDestinatario}
        </Badge>
      )}
      {totalBultos > 0 && (
        <Badge variant="dot" color="violet" visibleFrom="sm">
          {totalBultos} {totalBultos === 1 ? "bulto" : "bultos"}
        </Badge>
      )}
      {totalPeso > 0 && (
        <Badge variant="dot" color="orange" visibleFrom="sm">
          {formatPeso(totalPeso)}
        </Badge>
      )}
      <Button
        variant="light"
        color="red"
        disabled={isSubmitting}
        ml="auto"
        onClick={handleCancel}
      >
        Cancelar
      </Button>
      <Button
        loading={isSubmitting}
        disabled={disableSubmit}
        onClick={onSubmit}
      >
        {submitLabel}
      </Button>
    </PageFooter>
  );
};

export default Footer;
