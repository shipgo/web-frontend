import { useLocation, useParams } from "wouter";
import { IconEdit } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import StickyActionBar, { STICKY_ACTION_BAR_HEIGHT } from "@components/StickyActionBar";
import { useIsMobile } from "@hooks/useIsMobile";
import { isNotFoundError } from "@utils/httpErrors";

import MantenimientoPerfil from "../components/MantenimientoPerfil";

import { useMantenimientoDetalle } from "./hooks/useMantenimientoDetalle";

const DetalleMantenimiento = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const isMobile = useIsMobile();

  const { data: mantenimiento, isPending, isError, error, refetch } = useMantenimientoDetalle(id);
  const notFound = isError && isNotFoundError(error);

  // Escritorio: "Editar" en el encabezado. Mobile: en la barra fija.
  const editar =
    mantenimiento && !isError
      ? {
          label: "Editar",
          icon: <IconEdit size={18} />,
          onClick: () => navigate(`~/mantenimientos/${id}/editar`),
        }
      : undefined;
  const barra = isMobile ? editar : undefined;

  return (
    <PageContainer pb={barra ? STICKY_ACTION_BAR_HEIGHT + 16 : undefined}>
      <PageBreadcrumbsHeader
        entidad="Mantenimientos"
        accion="Detalle de mantenimiento"
        tituloMobile="Mantenimiento"
        primaryAction={isMobile ? undefined : editar}
      />

      <ScreenContainer
        onLoading={{ show: isPending, description: "Cargando mantenimiento..." }}
        onNotFound={{
          show: notFound,
          recurso: "Mantenimiento",
          listaHref: "~/mantenimientos",
          listaLabel: "Volver a mantenimientos",
        }}
        onError={{
          show: isError && !notFound,
          title: "No se pudo cargar el mantenimiento",
          description: "No pudimos cargar el mantenimiento. Probá de nuevo en unos minutos.",
          onClick: refetch,
        }}
      >
        {mantenimiento && <MantenimientoPerfil mantenimiento={mantenimiento} />}
      </ScreenContainer>

      {barra && <StickyActionBar fixed {...barra} />}
    </PageContainer>
  );
};

export default DetalleMantenimiento;
