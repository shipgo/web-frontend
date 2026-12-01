import { useLocation, useParams } from 'wouter';
import { Button, Card } from '@mantine/core';
import { IconEdit, IconTool } from '@tabler/icons-react';

import PageContainer from '@components/PageContainer';
import PageBreadcrumbsHeader from '@components/PageBreadcrumbsHeader';
import ScreenContainer from '@components/ScreenContainer';
import StickyActionBar, { STICKY_ACTION_BAR_HEIGHT } from '@components/StickyActionBar';
import { useIsMobile } from '@hooks/useIsMobile';
import { isNotFoundError } from '@utils/httpErrors';

import VehiculoPerfil from '../components/VehiculoPerfil';
import { useVehiculoDetalle } from './hooks/useVehiculoDetalle';

const DetalleVehiculo = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const isMobile = useIsMobile();
  const { data: vehiculo, isLoading, isError, error, refetch } = useVehiculoDetalle(id);
  const notFound = isError && isNotFoundError(error);
  // Las acciones sólo se ofrecen con el vehículo en pantalla.
  const listo = !isLoading && !isError && Boolean(vehiculo);

  const editar = () => navigate(`~/vehiculos/${id}/editar`);
  const verMantenimientos = vehiculo?.patente
    ? {
        label: 'Ver mantenimientos',
        icon: <IconTool size={18} />,
        onClick: () => navigate(`~/mantenimientos?patente=${encodeURIComponent(vehiculo.patente)}`),
      }
    : null;
  const hayBarra = isMobile && listo;

  return (
    <PageContainer pb={hayBarra ? STICKY_ACTION_BAR_HEIGHT + 16 : undefined}>
      <PageBreadcrumbsHeader entidad="Vehículos" accion="Detalle de vehículo">
        {!isMobile && listo && (
          <>
            {verMantenimientos && (
              <Button
                variant="default"
                leftSection={verMantenimientos.icon}
                onClick={verMantenimientos.onClick}
              >
                {verMantenimientos.label}
              </Button>
            )}
            <Button leftSection={<IconEdit size={18} />} onClick={editar}>
              Editar
            </Button>
          </>
        )}
      </PageBreadcrumbsHeader>

      {listo ? (
        <VehiculoPerfil vehiculo={vehiculo} mantenimiento={vehiculo.mantenimiento ?? null} />
      ) : (
        <Card>
          <ScreenContainer
            onLoading={{ show: isLoading, description: 'Cargando vehículo...' }}
            onNotFound={{
              show: notFound,
              recurso: 'Vehículo',
              listaHref: '~/vehiculos',
              listaLabel: 'Volver a vehículos',
            }}
            onError={{
              show: isError && !notFound,
              title: 'No se pudo cargar el vehículo',
              description: 'No pudimos cargar el vehículo. Probá de nuevo en unos minutos.',
              onClick: refetch,
            }}
          >
            <VehiculoPerfil vehiculo={vehiculo} />
          </ScreenContainer>
        </Card>
      )}

      {hayBarra && (
        <StickyActionBar
          fixed
          label="Editar"
          icon={<IconEdit size={18} />}
          onClick={editar}
          actions={verMantenimientos ? [verMantenimientos] : []}
        />
      )}
    </PageContainer>
  );
};

export default DetalleVehiculo;
