import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Card, Text } from "@mantine/core";
import { schemaResolver } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import RecursoNoEncontrado from "@components/RecursoNoEncontrado";
import { isNotFoundError } from "@utils/httpErrors";
import { applyApiError } from "@domain/apiError";
import { vehiculoApi } from "@api";
import { REINTENTAR_MAS_TARDE } from "@copy/common";

import VehiculoForm from "../components/VehiculoForm";
import Footer from "../components/Footer";
import { notificarFormularioInvalido } from "@utils/notificarFormularioInvalido";
import {
  VehiculoFormProvider,
  useVehiculoForm,
} from "../context/VehiculoFormContext";
import {
  VEHICULO_INITIAL_VALUES,
  VEHICULO_SCHEMA,
  normalizarPatente,
} from "../constants/schema";

const EditarVehiculo = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();

  const [loading, setLoading] = useState(false);
  const [loadingVehiculo, setLoadingVehiculo] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const form = useVehiculoForm({
    mode: "controlled",
    initialValues: VEHICULO_INITIAL_VALUES,
    validate: schemaResolver(VEHICULO_SCHEMA, { sync: true }),
  });

  // Cargar datos del vehículo
  useEffect(() => {
    let cancelled = false;

    const loadVehiculo = async () => {
      try {
        setLoadingVehiculo(true);
        setNotFound(false);
        const vehiculoData = await vehiculoApi.getById(id);
        if (cancelled) return;

        form.setValues({
          patente: vehiculoData.patente || "",
          tipoVehiculoID: vehiculoData.tipoVehiculo?.id?.toString() || null,
          marcaID: vehiculoData.modelo?.marca?.id?.toString() || null,
          modeloID: vehiculoData.modelo?.id?.toString() || null,
          combustibleID: vehiculoData.combustible?.id?.toString() || null,
          tipoRuedaID: vehiculoData.tipoRueda?.id?.toString() || null,
          anioCompra: vehiculoData.anioCompra || new Date().getFullYear(),
          kilometraje: vehiculoData.kilometraje || 0,
          cantidadRuedas: vehiculoData.cantidadRuedas || 4,
          pesoMaximo: vehiculoData.pesoMaximo || 0,
          consumoPromedio: vehiculoData.consumoPromedio || 0,
        });
        form.resetDirty();
      } catch (error) {
        if (cancelled) return;
        if (isNotFoundError(error)) {
          setNotFound(true);
          return;
        }
        console.error("Error cargando vehículo:", error);
        notifications.show({
          title: "No se pudo cargar el vehículo",
          message: REINTENTAR_MAS_TARDE,
          color: "red",
          icon: <IconX />,
        });
        navigate("~/vehiculos");
      } finally {
        if (!cancelled) setLoadingVehiculo(false);
      }
    };

    if (id) {
      loadVehiculo();
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = form.onSubmit(async (values) => {
    try {
      setLoading(true);

      // Payload = `VehiculoReqDTO` exacto (SHG-BE-008), mismo builder que
      // `CrearVehiculo`. El `estado` del vehículo NO se manda: lo maneja el
      // backend (asignación a viaje / service), no hay setter en la API.
      const vehiculoData = {
        patente: normalizarPatente(values.patente),
        tipoVehiculoID: parseInt(values.tipoVehiculoID),
        modeloID: parseInt(values.modeloID),
        combustibleID: parseInt(values.combustibleID),
        tipoRuedaID: parseInt(values.tipoRuedaID),
        anioCompra: parseInt(values.anioCompra),
        kilometraje: parseInt(values.kilometraje),
        cantidadRuedas: parseInt(values.cantidadRuedas),
        pesoMaximo: parseFloat(values.pesoMaximo),
        consumoPromedio: parseFloat(values.consumoPromedio),
      };

      await vehiculoApi.update(id, vehiculoData);

      notifications.show({
        title: "Vehículo actualizado",
        message: "Los cambios se guardaron correctamente",
        color: "green",
        icon: <IconCheck />,
      });

      navigate("~/vehiculos");
    } catch (error) {
      console.error("Error actualizando vehículo:", error);
      notifications.show({
        title: "No se pudo actualizar el vehículo",
        message: applyApiError(form, error, {
          fallbackMessage: REINTENTAR_MAS_TARDE,
        }),
        color: "red",
        icon: <IconX />,
      });
    } finally {
      setLoading(false);
    }
  }, notificarFormularioInvalido);

  return (
    <PageContainer>
      <PageBreadcrumbsHeader
        entidad="Vehículos"
        accion="Editar vehículo"
        descripcion={
          form.values.patente
            ? `Modificá los datos del vehículo ${form.values.patente}`
            : "Modificá los datos del vehículo"
        }
      />

      {notFound ? (
        <RecursoNoEncontrado recurso="Vehículo" listaHref="~/vehiculos" listaLabel="Volver a vehículos" />
      ) : loadingVehiculo ? (
        <Card>
          <Text c="dimmed">Cargando vehículo...</Text>
        </Card>
      ) : (
        <VehiculoFormProvider form={form}>
          {/* El `<form>` envuelve el footer para que Enter envíe (submit nativo). */}
          <form onSubmit={handleSubmit} noValidate>
            <VehiculoForm />
            <Footer
              isSubmitting={loading}
              submitLabel="Guardar cambios"
            />
          </form>
        </VehiculoFormProvider>
      )}
    </PageContainer>
  );
};

export default EditarVehiculo;
