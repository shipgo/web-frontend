import { useLocation } from "wouter";
import { Badge, Button, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageFooter from "@components/PageFooter";
import { useIsMobile } from "@hooks/useIsMobile";
import { applyApiError } from "@domain/apiError";
import { REINTENTAR_MAS_TARDE } from "@copy/common";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";
import { notificarFormularioInvalido } from "@utils/notificarFormularioInvalido";

import { useFormContext } from "./contexts/EnviosFormContext";
import useEnviosStats from "./hooks/useEnviosStats";
import { useCrearViaje } from "./hooks/useCrearViaje";
import { useRefrescarRecursosTras409 } from "./hooks/useRefrescarRecursosTras409";
import { buildViajeReqDTO } from "./utils";

const Footer = () => {
  const isMobile = useIsMobile();
  const [, navigate] = useLocation();
  const form = useFormContext();
  const {
    values: { vehiculo, choferes, enviosIncluidos, fechaHoraInicioPlanificada, fechaHoraFinPlanificada },
  } = form;

  const { totalPackages, totalStops } = useEnviosStats();
  const { mutate, isPending } = useCrearViaje();
  const refrescarRecursosTras409 = useRefrescarRecursosTras409();

  const confirmarSalida = useConfirmarSalida(() => navigate("~/viajes"));

  const handleCancel = () => {
    // `isDirty()` no detecta bien el `Map` de envíos: se chequea el contenido
    // del form además (SHG-FE-106).
    const tieneCambios =
      form.isDirty() ||
      (enviosIncluidos?.size ?? 0) > 0 ||
      Boolean(vehiculo) ||
      (choferes?.length ?? 0) > 0 ||
      Boolean(fechaHoraInicioPlanificada) ||
      Boolean(fechaHoraFinPlanificada);

    confirmarSalida(tieneCambios);
  };

  const handleSubmit = (values) => {
    mutate(buildViajeReqDTO(values), {
      onSuccess: () => {
        notifications.show({
          color: "green",
          title: "Viaje creado",
          message: "El viaje se creó correctamente y quedó planificado",
          icon: <IconCheck />,
        });
        navigate("~/viajes");
      },
      onError: (error) => {
        console.error("Error creando viaje:", error);
        refrescarRecursosTras409(error);
        // Body anidado (`ViajeReqDTO.viaje`): los `field` vienen prefijados
        // "viaje." — el helper los alinea a los nombres planos del form.
        const message = applyApiError(form, error, {
          stripPrefix: "viaje",
          fallbackMessage: REINTENTAR_MAS_TARDE,
        });
        notifications.show({
          color: "red",
          title: "No se pudo crear el viaje",
          message,
          icon: <IconX />,
        });
      },
    });
  };

  return (
    <PageFooter>
      {!isMobile && totalPackages > 0 && (
        <Badge variant="dot" color="blue">
          {totalPackages} Envíos
        </Badge>
      )}
      {!isMobile && vehiculo && (
        <Badge variant="dot" color="green">
          {vehiculo.modelo?.nombre ?? "Vehículo"} ({vehiculo.patente})
        </Badge>
      )}
      {!isMobile && (
        <Text size="sm" c="dimmed" fw={500} mr="auto">
          {totalStops > 0 && `${totalStops} ${totalStops === 1 ? 'parada' : 'paradas'} en total`}
        </Text>
      )}
      <Button
        color="red"
        variant="light"
        mih={isMobile ? 44 : undefined}
        disabled={isPending}
        onClick={handleCancel}
      >
        Cancelar
      </Button>
      <Button
        mih={isMobile ? 44 : undefined}
        loading={isPending}
        onClick={() => form.onSubmit(handleSubmit, notificarFormularioInvalido)()}
      >
        {isMobile && totalPackages > 0
          ? `Crear viaje · ${totalPackages} ${totalPackages === 1 ? 'envío' : 'envíos'}`
          : 'Crear viaje'}
      </Button>
    </PageFooter>
  );
};

export default Footer;
