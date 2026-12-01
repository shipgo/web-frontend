import { Alert, Card, Stack, Text } from '@mantine/core';
import {
  IconGasStation,
  IconGauge,
  IconId,
  IconRuler,
  IconTool,
  IconWeight,
} from '@tabler/icons-react';

import DetailSections from '@components/DetailSections';
import DetailSummaryCard from '@components/DetailSummaryCard';
import { estadoBadge } from '@domain/estados';
import { formatPeso } from '@domain/format';
import { mantenimientoEtiqueta } from '../utils/mantenimiento';

const VehiculoPerfilContenido = ({ vehiculo, showAllInfo, mantenimiento }) => {
  const marcaModelo = vehiculo.modelo?.marca?.nombre && vehiculo.modelo?.nombre
    ? `${vehiculo.modelo.marca.nombre} ${vehiculo.modelo.nombre}`
    : vehiculo.marca?.nombre || 'Sin modelo';

  const tipoVehiculo = vehiculo.tipoVehiculo?.nombre || vehiculo.tipo_vehiculo?.nombre || 'Sin tipo';
  const estado = vehiculo.estado || vehiculo.status;
  const { kilometraje } = vehiculo;

  const sections = [
    {
      value: 'specs',
      title: 'Especificaciones técnicas',
      subtitle: 'Combustible y consumo',
      icon: <IconGasStation size={24} />,
      items: [
        {
          icon: <IconGasStation size={16} />,
          label: 'Combustible',
          value: vehiculo.combustible?.nombre,
        },
        {
          icon: <IconGauge size={16} />,
          label: 'Consumo promedio',
          value: vehiculo.consumoPromedio ? `${vehiculo.consumoPromedio} L/100km` : null,
        },
      ],
    },
    {
      value: 'ruedas',
      title: 'Ruedas y capacidad',
      subtitle: 'Rodado y carga máxima',
      icon: <IconRuler size={24} />,
      items: [
        {
          icon: <IconRuler size={16} />,
          label: 'Tipo de rueda',
          value: vehiculo.tipoRueda?.nombre || vehiculo.tipo_rueda?.nombre,
        },
        { icon: <IconId size={16} />, label: 'Cantidad de ruedas', value: vehiculo.cantidadRuedas },
        {
          icon: <IconWeight size={16} />,
          label: 'Peso máximo',
          value: vehiculo.pesoMaximo ? formatPeso(vehiculo.pesoMaximo) : null,
        },
      ],
    },
  ];

  return (
    <Stack gap="md">
      <DetailSummaryCard
        title={vehiculo.patente}
        badge={estado ? estadoBadge('vehiculo', estado) : undefined}
        subtitle={marcaModelo}
        items={[
          { label: 'Tipo de vehículo', value: tipoVehiculo },
          { label: 'Año de compra', value: vehiculo.anioCompra },
          {
            label: 'Kilometraje',
            value: kilometraje === null || kilometraje === undefined
              ? null
              : `${kilometraje.toLocaleString('es-AR')} km`,
          },
          { label: 'Sucursal', value: vehiculo.sucursal?.nombre },
        ]}
      />

      {mantenimiento && (
        <Alert variant="light" color="orange" icon={<IconTool size={18} />}>
          {mantenimientoEtiqueta(mantenimiento)}
        </Alert>
      )}

      {showAllInfo && <DetailSections sections={sections} />}
    </Stack>
  );
};

/**
 * Perfil de un vehículo: resumen, aviso de mantenimiento y secciones.
 *
 * @param {Object} props
 * @param {Object} props.vehiculo - Datos del vehículo a mostrar
 * @param {boolean} [props.showAllInfo] - Si debe mostrar las secciones o sólo el resumen
 * @param {{ fechaHoraMantenimiento: string, fechaHoraFin: string, vigente: boolean }} [props.mantenimiento] -
 *   Mantenimiento vigente o próximo (`VehiculoDTO.mantenimiento`, SHG-BE-108), si lo hay.
 */
const VehiculoPerfil = ({ vehiculo, showAllInfo = true, mantenimiento = null }) =>
  vehiculo ? (
    <VehiculoPerfilContenido vehiculo={vehiculo} showAllInfo={showAllInfo} mantenimiento={mantenimiento} />
  ) : (
    <Card>
      <Text c="dimmed">No se encontró información del vehículo</Text>
    </Card>
  );

export default VehiculoPerfil;
