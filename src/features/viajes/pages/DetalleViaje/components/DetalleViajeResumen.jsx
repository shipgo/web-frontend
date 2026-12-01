import DetailSummaryCard from '@components/DetailSummaryCard';
import { estadoBadge } from '@domain/estados';
import { formatFechaHora } from '@domain/format';

const choferLabel = (chofer) =>
  [chofer?.nombre, chofer?.apellido].filter(Boolean).join(' ') || '—';

const DetalleViajeResumen = ({ viaje, id }) => {
  const choferes = viaje.choferes?.length ? viaje.choferes : viaje.chofer ? [viaje.chofer] : [];

  return (
    <DetailSummaryCard
      title={`Viaje #${id}`}
      badge={estadoBadge('viaje', viaje.estado)}
      subtitle={`Sucursal: ${viaje.sucursal?.nombre ?? '—'}`}
      items={[
        { label: 'Salida planificada', value: formatFechaHora(viaje.fechaHoraInicioPlanificada) },
        { label: 'Salida real', value: formatFechaHora(viaje.fechaHoraInicio) },
        { label: 'Llegada planificada', value: formatFechaHora(viaje.fechaHoraFinPlanificada) },
        { label: 'Llegada real', value: formatFechaHora(viaje.fechaHoraFin) },
        {
          label: 'Vehículo',
          value: [viaje.vehiculo?.patente, viaje.vehiculo?.modelo?.nombre].filter(Boolean).join(' - '),
        },
        { label: 'Choferes', value: choferes.map(choferLabel).join(', ') },
        { label: 'Responsable', value: choferLabel(viaje.responsable) },
        { label: 'Sucursal', value: viaje.sucursal?.nombre },
      ]}
    />
  );
};

export default DetalleViajeResumen;
