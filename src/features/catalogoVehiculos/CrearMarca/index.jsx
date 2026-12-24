import { useCallback, useState } from "react";
import { useLocation } from "wouter";
import { useForm, schemaResolver } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import { applyApiError } from "@domain/apiError";
import { useQueryClient } from "@tanstack/react-query";
import { catalogoKeys } from "@hooks/useCatalogos";
import { REINTENTAR_MAS_TARDE } from "@copy/common";
import { marcaApi } from "../api/catalogoVehiculos.api";
import MarcaForm from "../components/MarcaForm";
import { MARCA_SCHEMA, MARCA_INITIAL_VALUES } from "../constants/schema";

const CrearMarca = () => {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    mode: "controlled",
    initialValues: MARCA_INITIAL_VALUES,
    validate: schemaResolver(MARCA_SCHEMA, { sync: true }),
  });

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setLoading(true);

        await marcaApi.save({ nombre: values.nombre });
        queryClient.invalidateQueries({ queryKey: catalogoKeys.marcas });

        notifications.show({
          title: "Marca creada",
          message: "La marca se creó correctamente.",
          color: "green",
          icon: <IconCheck />,
        });

        navigate("~/catalogo-vehiculos/marcas");
      } catch (error) {
        console.error("Error creando marca:", error);
        notifications.show({
          title: "No se pudo crear la marca",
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
    [navigate, form, queryClient]
  );

  const handleCancel = useCallback(() => {
    navigate("~/catalogo-vehiculos/marcas");
  }, [navigate]);

  return (
    <PageContainer>
      <PageBreadcrumbsHeader
        entidad="Marcas"
        entidadHref="/marcas"
        accion="Crear marca"
        descripcion="Completá el nombre para registrar una nueva marca"
      />

      <MarcaForm
        form={form}
        onSubmit={handleSubmit}
        loading={loading}
        onCancel={handleCancel}
      />
    </PageContainer>
  );
};

export default CrearMarca;
