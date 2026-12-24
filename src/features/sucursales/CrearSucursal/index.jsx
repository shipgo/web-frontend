import { useCallback, useState } from "react";
import { useLocation } from "wouter";
import { useForm, schemaResolver } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import { applyApiError } from "@domain/apiError";
import { sucursalApi } from "@api";
import { useQueryClient } from "@tanstack/react-query";
import { catalogoKeys } from "@hooks/useCatalogos";
import { REINTENTAR_MAS_TARDE } from "@copy/common";
import SucursalForm from "../components/SucursalForm";
import { SUCURSAL_SCHEMA, SUCURSAL_INITIAL_VALUES } from "../constants/schema";

const CrearSucursal = () => {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    mode: "controlled",
    initialValues: SUCURSAL_INITIAL_VALUES,
    validate: schemaResolver(SUCURSAL_SCHEMA, { sync: true }),
  });

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setLoading(true);

        const payload = {
          nombre: values.nombre,
          // `email` es opcional (SHG-BE-008): mandamos `null` en vez de "" cuando
          // no se informó, para no persistir un string vacío.
          email: values.email?.trim() || null,
          prefijo: values.prefijo,
          telefono: values.telefono,
          puntoEntrega: {
            numeroCalle: values.numeroCalle,
            nombreCalle: values.nombreCalle,
            localidadID: parseInt(values.localidadID),
          },
        };

        await sucursalApi.save(payload);
        queryClient.invalidateQueries({ queryKey: catalogoKeys.sucursales });

        notifications.show({
          title: "Sucursal creada",
          message: "La sucursal se creó correctamente.",
          color: "green",
          icon: <IconCheck />,
        });

        navigate("~/sucursales");
      } catch (error) {
        console.error("Error creando sucursal:", error);
        // El payload anida los datos de dirección en `puntoEntrega`, así que los
        // `field` de Bean Validation vienen como "puntoEntrega.xxx" — el helper
        // los alinea a los nombres planos del form.
        notifications.show({
          title: "No se pudo crear la sucursal",
          message: applyApiError(form, error, {
            stripPrefix: "puntoEntrega",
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
    navigate("~/sucursales");
  }, [navigate]);

  return (
    <PageContainer>
      <PageBreadcrumbsHeader
        entidad="Sucursales"
        accion="Crear sucursal"
        descripcion="Completá los datos para registrar una nueva sucursal"
      />

      <SucursalForm
        form={form}
        onSubmit={handleSubmit}
        loading={loading}
        onCancel={handleCancel}
      />
    </PageContainer>
  );
};

export default CrearSucursal;
