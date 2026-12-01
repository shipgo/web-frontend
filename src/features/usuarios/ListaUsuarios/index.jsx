import { useEffect, useState } from 'react';
import { useSet } from '@mantine/hooks';

import PageContainer from '@components/PageContainer';
import ListContainer from '@components/ListContainer';
import ListFooter from '@components/ListFooter';
import SelectionBanner from '@components/SelectionBanner';

import { usuarioApi } from '@api';
import { useAuthStore } from '@stores/auth.store';
import { useBulkDelete } from '@hooks/useBulkDelete';
import { useCsvExport } from '@hooks/useCsvExport';
import { useExportSelectedCsv } from '@hooks/useExportSelectedCsv';

import ListaUsuariosHeader from './components/ListaUsuariosHeader';
import ListaUsuariosFiltros from './components/ListaUsuariosFiltros';
import ListaUsuariosTabla from './components/ListaUsuariosTabla';
import ListaUsuariosCards from './components/ListaUsuariosCards';

import { useGetUsuarios } from './hooks/useGetUsuarios';
import { canManageUsuario } from '../utils';
import { nombreCompleto } from '@domain/usuario';
import { listaEstados } from '@copy/common';
import { USUARIOS_CSV_COLUMNS } from './listaUsuarios.csv';

const ESTADOS_LISTA = listaEstados({ singular: 'usuario', plural: 'usuarios', genero: 'm' });

const ListaUsuarios = () => {
  const { params, setPage, setFilters, clearFilters, refetch, usuariosQuery, fetchExportRows, PAGE_LIMIT } =
    useGetUsuarios();
  const { data = {}, isFetching: isLoading, isError } = usuariosQuery;
  const currentUser = useAuthStore((state) => state.user);

  // Idem `ListaEnvios`: remontar los filtros al limpiar para que el form interno
  // vuelva a sus valores iniciales.
  const [filtrosKey, setFiltrosKey] = useState(0);
  const handleClearFilters = () => {
    clearFilters();
    setFiltrosKey((k) => k + 1);
  };

  // SHG-FE-094 / SHG-FE-095: nunca permitir que el usuario logueado se
  // auto-elimine (hard delete sin guarda de backend contra auto-borrado) —
  // mismo criterio que `isSelf` en `ListaUsuariosTabla.jsx`, que ya
  // deshabilita el checkbox de esa fila. Se repite el filtro acá antes de
  // `confirmBulkDelete` como defensa en profundidad, no confiar sólo en que
  // el checkbox nunca se haya podido tildar.
  const isSelf = (usuario) =>
    Boolean(currentUser?.id) && String(currentUser.id) === String(usuario.id);
  // SHG-FE-121: tampoco se seleccionan (ni borran) otros ADMIN/SUPERUSER si
  // quien mira es ADMIN.
  const isSelectable = (usuario) => !isSelf(usuario) && canManageUsuario(currentUser, usuario);

  const { exportar, isExporting } = useCsvExport({
    fetchRows: fetchExportRows,
    columns: USUARIOS_CSV_COLUMNS,
    entidad: 'usuarios',
    entidadLabel: 'usuarios',
  });

  const selectedIds = useSet();

  useEffect(() => {
    selectedIds.clear();
  }, [data.results]);

  const { exportarSeleccionados } = useExportSelectedCsv({
    columns: USUARIOS_CSV_COLUMNS,
    entidad: 'usuarios-seleccionados',
    entidadLabel: 'usuarios',
  });

  const { confirmBulkDelete } = useBulkDelete({
    deleteFn: (id) => usuarioApi.delete(id),
    singular: 'usuario',
    plural: 'usuarios',
    getLabel: (item) => nombreCompleto(item),
    onSettled: () => {
      refetch();
      selectedIds.clear();
    },
  });

  const onToggle = (id) => selectedIds.has(id) ? selectedIds.delete(id) : selectedIds.add(id);
  const onToggleAll = () => {
    // Excluye la propia fila: nunca es seleccionable (ver `isSelf` arriba).
    const seleccionables = (data.results ?? []).filter(isSelectable);
    if (seleccionables.length > 0 && seleccionables.every((i) => selectedIds.has(i.id))) {
      seleccionables.forEach((i) => selectedIds.delete(i.id));
    } else {
      seleccionables.forEach((i) => selectedIds.add(i.id));
    }
  };

  return (
    <PageContainer>
      <ListaUsuariosHeader
        onExportCsv={exportar}
        isExporting={isExporting}
        exportDisabled={isLoading || isError}
      />

      <ListaUsuariosFiltros
        key={filtrosKey}
        onFiltersChange={setFilters}
        disabled={isLoading}
        resultsCount={data.total}
        onClear={handleClearFilters}
      />

      <SelectionBanner
        count={selectedIds.size}
        singular="usuario seleccionado"
        plural="usuarios seleccionados"
        onClear={() => selectedIds.clear()}
        onExport={() => exportarSeleccionados(data.results, selectedIds)}
        onDelete={() =>
          confirmBulkDelete(
            (data.results ?? []).filter((item) => selectedIds.has(item.id) && isSelectable(item)),
          )
        }
      />

      <ListContainer>
        <ListaUsuariosCards
          items={data.results}
          selectedIds={selectedIds}
          onToggle={onToggle}
          onRefresh={refetch}
          onLoading={{ show: isLoading, description: 'Cargando usuarios...' }}
          onError={{ show: isError, onClick: refetch, title: ESTADOS_LISTA.error }}
          onEmptyData={{
            show: data.total === 0 && Object.keys(params.filters).length === 0,
            title: ESTADOS_LISTA.vacioTitulo,
            description: ESTADOS_LISTA.vacioDescripcion,
          }}
          onEmptyFiltersData={{
            show: data.total === 0 && Object.keys(params.filters).length > 0,
            title: ESTADOS_LISTA.sinResultadosTitulo,
            description: ESTADOS_LISTA.sinResultadosDescripcion,
            onClick: handleClearFilters,
          }}
        >
          <ListaUsuariosTabla
            items={data.results}
            selectedIds={selectedIds}
            onToggle={onToggle}
            onToggleAll={onToggleAll}
            onRefresh={refetch}
          />
        </ListaUsuariosCards>
      </ListContainer>

      <ListFooter
        total={data.total}
        page={params.page}
        pageSize={PAGE_LIMIT}
        onPageChange={setPage}
        onRefresh={refetch}
        isLoading={isLoading}
      />
    </PageContainer>
  );
};

export default ListaUsuarios;
