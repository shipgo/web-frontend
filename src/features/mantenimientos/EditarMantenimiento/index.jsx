import { useParams } from "wouter";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import { useEntidad } from "@hooks/useEntidad";
import { mantenimientoApi } from "../api/mantenimientos.api";

import EditarMantenimientoForm from "./components/EditarMantenimientoForm";

const RECURSO_MANTENIMIENTO = {
  clave: "mantenimientos",
  nombre: "mantenimiento",
  listaHref: "~/mantenimientos",
  listaLabel: "Volver a mantenimientos",
};

/**
 * Carga el mantenimiento y delega en `EditarMantenimientoForm`, que monta el
 * form una sola vez con los `initialValues` ya resueltos (mismo patrón que
 * `EditarEnvio` — `SHG-FE-031`).
 */
const EditarMantenimiento = () => {
  const { id } = useParams();
  const { data: mantenimiento, cargando, error, noEncontrado, estados } = useEntidad(
    RECURSO_MANTENIMIENTO,
    id,
    mantenimientoApi.getById,
    { edicion: true },
  );

  if (mantenimiento && !cargando && !error && !noEncontrado) {
    return <EditarMantenimientoForm key={id} id={id} mantenimiento={mantenimiento} />;
  }

  return (
    <PageContainer>
      <PageBreadcrumbsHeader entidad="Mantenimientos" accion="Editar mantenimiento" />
      <ScreenContainer {...estados} />
    </PageContainer>
  );
};

export default EditarMantenimiento;
