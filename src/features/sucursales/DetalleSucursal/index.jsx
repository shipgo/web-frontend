import { useLocation, useParams } from "wouter";
import { IconEdit } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import { useEntidad } from "@hooks/useEntidad";
import { sucursalApi } from "@api";
import SucursalPerfil from "../components/SucursalPerfil";
import { RECURSO_SUCURSAL } from "../constants/recurso";

const DetalleSucursal = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { data: sucursal, cargando, error, noEncontrado, estados } = useEntidad(
    RECURSO_SUCURSAL,
    id,
    sucursalApi.getById,
  );
  // "Editar" sólo con la sucursal en pantalla.
  const listo = !cargando && !error && !noEncontrado && Boolean(sucursal);

  return (
    <PageContainer>
      <PageBreadcrumbsHeader
        entidad="Sucursales"
        accion="Detalle de sucursal"
        descripcion={sucursal?.nombre || "Información completa de la sucursal"}
        primaryAction={
          listo
            ? {
                label: "Editar",
                icon: <IconEdit size={18} />,
                onClick: () => navigate(`~/sucursales/${id}/editar`),
              }
            : undefined
        }
      />

      <ScreenContainer {...estados}>
        <SucursalPerfil sucursal={sucursal} />
      </ScreenContainer>
    </PageContainer>
  );
};

export default DetalleSucursal;
