import { useParams } from "wouter";
import { IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import { envioApi } from "@api";
import { useEntidad } from "@hooks/useEntidad";
import { useAvisoDeError, useCategorias } from "@hooks/useCatalogos";

import EditarEnvioForm from "./components/EditarEnvioForm";
import { RECURSO_ENVIO } from "../../constants";
import { esEnvioEditable } from "../../utils";
import EnvioNoEditable from "./components/EnvioNoEditable";

/**
 * Carga el envío + catálogos y delega en el form canónico (`EditarEnvioForm`,
 * comparte `EnvioFormProvider`/schema/secciones con `CrearEnvios` — `SHG-FE-031`).
 * Resuelve acá el estado de carga, el 404 y el gate `editable` (`SHG-FE-004`/`SHG-FE-125`) para que el form monte una sola vez con los `initialValues`
 * ya resueltos.
 */
const EditarEnvio = () => {
  const { id } = useParams();

  const { data: envio, noEncontrado, estados } = useEntidad(RECURSO_ENVIO, id, envioApi.getById, {
    edicion: true,
  });
  const { opciones: categorias, error: errorCategorias } = useCategorias();
  useAvisoDeError(errorCategorias, "No se pudieron cargar las categorías", { icon: <IconX /> });

  return (
    <PageContainer>
      {noEncontrado && <PageBreadcrumbsHeader entidad="Envíos" accion="Editar envío" />}
      <ScreenContainer {...estados}>
        {envio && (
          <>
            {!esEnvioEditable(envio) ? (
              <EnvioNoEditable id={id} estado={envio.estado} />
            ) : (
              <EditarEnvioForm id={id} envio={envio} categorias={categorias} />
            )}
          </>
        )}
      </ScreenContainer>
    </PageContainer>
  );
};

export default EditarEnvio;
