import { Virtuoso } from "react-virtuoso";
import { Center, Text } from "@mantine/core";

import ScreenContainer from "@components/ScreenContainer";
import SelectableItemList from "@components/SelectableItemList";
import { VirtuosoItem } from "@components/VirtuosoListA11y";
import { REINTENTAR_MAS_TARDE } from "@copy/common";

import ItemVehiculo from "./ItemVehiculo";
import { useFormContext } from "../contexts/EnviosFormContext";
import { motivoNoDisponible } from "@features/vehiculos/utils/mantenimiento";
import useEnviosStats from "../hooks/useEnviosStats";

// FE-24: a nivel de módulo, para que Virtuoso no desmonte y monte estas partes
// en cada render. Los datos llegan por `context`.
const EmptyPlaceholder = ({ context }) => {
  const { sinDisponibles, isFetching, isError, refetch, fechasSeleccionadas } =
    context;

  return (
    <ScreenContainer
      styleProps={{
        h: "100%",
      }}
      onLoading={{
        show: isFetching,
        description: "Cargando vehículos disponibles...",
      }}
      onError={{
        show: isError,
        onClick: refetch,
        title: "No pudimos cargar los vehículos",
        description: REINTENTAR_MAS_TARDE,
      }}
      onEmptyData={{
        show: !isFetching && !isError && sinDisponibles,
        title: fechasSeleccionadas
          ? "No hay vehículos disponibles"
          : "Seleccioná las fechas del viaje",
        description: fechasSeleccionadas
          ? "No hay vehículos disponibles en las fechas elegidas."
          : "Completá la salida y la llegada planificadas en \"Detalles del viaje\" para ver los vehículos disponibles.",
      }}
    />
  );
};

const Footer = ({ context }) => {
  const { isFetching, isError, total } = context;

  if (isFetching || isError || total === 0) return null;

  return (
    <Center h="72px">
      <Text c="dimmed">No hay más vehículos disponibles.</Text>
    </Center>
  );
};

const COMPONENTS = { Item: VirtuosoItem, EmptyPlaceholder, Footer };

const ListaVehiculosDisponibles = ({
  vehiculos,
  enMantenimiento = [],
  isFetching,
  isError,
  refetch,
  fechasSeleccionadas,
}) => {
  const {
    setFieldValue,
    values: { vehiculo },
  } = useFormContext();

  const { pesoTotal } = useEnviosStats();

  // Disponibles primero y, debajo, los que están en mantenimiento (no seleccionables).
  const items = [...vehiculos, ...enMantenimiento];

  const handleSelectedVehicle = (vehicle) => {
    setFieldValue("vehiculo", vehicle);
  };

  return (
    <Virtuoso
      data={items}
      style={{ flex: 1 }}
      components={COMPONENTS}
      context={{
        sinDisponibles: vehiculos.length === 0,
        total: items.length,
        isFetching,
        isError,
        refetch,
        fechasSeleccionadas,
      }}
      itemContent={(_, vehicle) => {
        const enMant = enMantenimiento.some((v) => v.id === vehicle.id);

        return (
          <SelectableItemList
            singleSelection
            key={vehicle.id}
            selected={!enMant && vehiculo?.id === vehicle.id}
            disabled={enMant}
            onClick={() => handleSelectedVehicle(vehicle)}
          >
            <ItemVehiculo
              vehicle={vehicle}
              pesoTotal={pesoTotal}
              motivoNoDisponible={enMant ? motivoNoDisponible(vehicle) : undefined}
            />
          </SelectableItemList>
        );
      }}
    />
  );
};

export default ListaVehiculosDisponibles;
