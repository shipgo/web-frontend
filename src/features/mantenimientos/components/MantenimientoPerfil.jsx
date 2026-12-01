import { Stack, Text } from "@mantine/core";
import { IconCar, IconFileDescription, IconUser } from "@tabler/icons-react";

import DetailSections from "@components/DetailSections";
import DetailSummaryCard from "@components/DetailSummaryCard";
import { formatFechaHora } from "@domain/format";

/**
 * Detalle de un `MantenimientoDTO` (backend, `dto/MantenimientoDTO.java`):
 * `nombreMecanico`, `apellidoMecanico`, `descripcion`, `fechaHoraMantenimiento` (inicio), `fechaHoraFin`,
 * `fechaHoraRegistro`, `tipoMantenimiento`, `vehiculo`, `sucursal`.
 * NO hay estado ni costo — `Mantenimiento` es un registro histórico sin ciclo
 * de vida (ver bitácora de `SHG-FE-020`).
 *
 * @param {Object} props
 * @param {Object} props.mantenimiento - `MantenimientoDTO`
 */
const MantenimientoPerfil = ({ mantenimiento }) => {
  const vehiculo = mantenimiento.vehiculo;
  const patente = vehiculo?.patente;
  const marcaModelo = vehiculo
    ? `${vehiculo.modelo?.marca?.nombre ?? ""} ${vehiculo.modelo?.nombre ?? ""}`.trim()
    : null;
  const tipo = mantenimiento.tipoMantenimiento?.nombre;
  const descripcion = mantenimiento.descripcion?.trim();

  return (
    <Stack gap="md">
      <DetailSummaryCard
        title={`Mantenimiento #${mantenimiento.id}`}
        badge={tipo ? { label: tipo } : undefined}
        subtitle={[patente, marcaModelo].filter(Boolean).join(" · ")}
        items={[
          { label: "Desde", value: formatFechaHora(mantenimiento.fechaHoraMantenimiento) },
          { label: "Hasta", value: formatFechaHora(mantenimiento.fechaHoraFin) },
          { label: "Fecha de registro", value: formatFechaHora(mantenimiento.fechaHoraRegistro) },
          { label: "Sucursal", value: mantenimiento.sucursal?.nombre },
        ]}
      />

      <DetailSections
        sections={[
          {
            value: "vehiculo",
            title: "Vehículo",
            subtitle: "Unidad del mantenimiento",
            icon: <IconCar size={24} />,
            items: [
              { icon: <IconCar size={16} />, label: "Patente", value: patente },
              { icon: <IconCar size={16} />, label: "Marca y modelo", value: marcaModelo },
            ],
          },
          {
            value: "mecanico",
            title: "Mecánico responsable",
            subtitle: "Persona a cargo del trabajo",
            icon: <IconUser size={24} />,
            items: [
              { icon: <IconUser size={16} />, label: "Nombre", value: mantenimiento.nombreMecanico },
              { icon: <IconUser size={16} />, label: "Apellido", value: mantenimiento.apellidoMecanico },
            ],
          },
          descripcion && {
            value: "descripcion",
            title: "Descripción",
            subtitle: "Detalle del trabajo",
            icon: <IconFileDescription size={24} />,
            children: (
              <Text size="sm" style={{ overflowWrap: "anywhere" }}>
                {descripcion}
              </Text>
            ),
          },
        ]}
      />
    </Stack>
  );
};

export default MantenimientoPerfil;
