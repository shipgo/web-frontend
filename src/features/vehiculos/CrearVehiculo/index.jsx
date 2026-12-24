import { useState } from "react";
import { useLocation } from "wouter";
import { schemaResolver } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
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

const CrearVehiculo = () => {
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);

  const form = useVehiculoForm({
    mode: "controlled",
    initialValues: VEHICULO_INITIAL_VALUES,
    validate: schemaResolver(VEHICULO_SCHEMA, { sync: true }),
  });

  const handleSubmit = form.onSubmit(async (values) => {
    try {
      setLoading(true);

      // Payload = `VehiculoReqDTO` exacto (SHG-BE-008): IDs + `anioCompra` como
      // enteros (Long/Integer server-side), `pesoMaximo` / `consumoPromedio`
      // como Double. Los `Select` guardan strings y los `NumberInput` numbers.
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

      await vehiculoApi.save(vehiculoData);

      notifications.show({
        title: "Vehículo creado",
        message: "El vehículo se creó correctamente",
        color: "green",
        icon: <IconCheck />,
      });

      navigate("~/vehiculos");
    } catch (error) {
      console.error("Error creando vehículo:", error);
      notifications.show({
        title: "No se pudo crear el vehículo",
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
        accion="Crear vehículo"
        descripcion="Completá los datos del nuevo vehículo"
      />

      <VehiculoFormProvider form={form}>
        {/* El `<form>` envuelve el footer para que Enter envíe (submit nativo). */}
        <form onSubmit={handleSubmit} noValidate>
          <VehiculoForm />
          <Footer
            isSubmitting={loading}
            submitLabel="Crear vehículo"
          />
        </form>
      </VehiculoFormProvider>
    </PageContainer>
  );
};

export default CrearVehiculo;
