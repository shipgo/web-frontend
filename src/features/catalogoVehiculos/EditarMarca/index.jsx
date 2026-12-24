import { useCallback, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useForm, schemaResolver } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import { useEntidad } from "@hooks/useEntidad";
import { applyApiError } from "@domain/apiError";
import { useQueryClient } from "@tanstack/react-query";
import { catalogoKeys } from "@hooks/useCatalogos";
import { REINTENTAR_MAS_TARDE } from "@copy/common";
import { marcaApi } from "../api/catalogoVehiculos.api";
import MarcaForm from "../components/MarcaForm";
import { RECURSO_MARCA } from "../constants/recursos";
import { MARCA_SCHEMA, MARCA_INITIAL_VALUES } from "../constants/schema";

const EditarMarca = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState(false);

  const form = useForm({
    mode: "controlled",
    initialValues: MARCA_INITIAL_VALUES,
    validate: schemaResolver(MARCA_SCHEMA, { sync: true }),
  });

  const { estados } = useEntidad(RECURSO_MARCA, id, marcaApi.getById, {
    alCargar: (marca) => {
      form.setValues({ nombre: marca.nombre || "" });
      form.resetDirty();
    },
  });

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setLoading(true);

        await marcaApi.update(id, { nombre: values.nombre });
        queryClient.invalidateQueries({ queryKey: catalogoKeys.marcas });

        notifications.show({
          title: "Marca actualizada",
          message: "La marca se actualizó correctamente.",
          color: "green",
          icon: <IconCheck />,
        });

        navigate("~/catalogo-vehiculos/marcas");
      } catch (error) {
        console.error("Error actualizando marca:", error);
        notifications.show({
          title: "No se pudo actualizar la marca",
          message: applyApiError(form, error, {
            fallbackMessage: REINTENTAR_MAS_TARDE,
          }),
          color: "red",
          icon: <IconX />,
        });
      } finally {
        setLoading(false);
      }
    },
    [id, navigate, form, queryClient]
  );

  const handleCancel = useCallback(() => {
    navigate("~/catalogo-vehiculos/marcas");
  }, [navigate]);

  return (
    <PageContainer>
      <PageBreadcrumbsHeader
        entidad="Marcas"
        entidadHref="/marcas"
        accion="Editar marca"
        descripcion="Modificá el nombre de la marca"
      />

      <ScreenContainer {...estados}>
        <MarcaForm
          form={form}
          onSubmit={handleSubmit}
          loading={loading}
          onCancel={handleCancel}
          isEdit
        />
      </ScreenContainer>
    </PageContainer>
  );
};

export default EditarMarca;
