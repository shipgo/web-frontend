import { useLocation } from 'wouter';

import RowActionsMenu from '@components/RowActionsMenu';

import { getActionsForRow } from '../components/envioRowHelpers';
import { useDeleteEnvio } from './useDeleteEnvio';

/** Menú de acciones de un envío, el mismo en la tabla y en las tarjetas. */
export const useEnvioRowActions = (onRefresh) => {
  const [, navigate] = useLocation();
  const { confirmDelete } = useDeleteEnvio(onRefresh);

  // Rutas absolutas (`~`): `/mapa` no está anidado bajo `/envios`; el mapa lee
  // `?viaje=` y preselecciona ese viaje (`useSeleccionarViajeDeQueryParam`).
  return (envio) => (
    <RowActionsMenu
      actions={getActionsForRow(envio, {
        onVerDetalles: () => navigate(`~/envios/${envio.id}`),
        onImprimirEtiqueta: () => navigate(`~/envios/${envio.id}/etiqueta`),
        onEditar: () => navigate(`~/envios/editar/${envio.id}`),
        onEliminar: () => confirmDelete(envio),
        onLocalizar: (viajeId) => navigate(`~/mapa?viaje=${viajeId}`),
      })}
      width={160}
      ariaLabel={`Acciones de ${envio.codigoSeguimiento}`}
    />
  );
};
