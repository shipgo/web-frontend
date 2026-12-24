import { useQueryClient } from "@tanstack/react-query";
import { catalogoKeys } from "@hooks/useCatalogos";
import { useState } from "react";

import PageContainer from "@components/PageContainer";
import ResponsiveList from "@components/ResponsiveList";
import ListCard from "@components/ListCard";
import ListContainer from "@components/ListContainer";
import ListFooter from "@components/ListFooter";
import RowActionsMenu from "@components/RowActionsMenu";
import SelectionBanner from "@components/SelectionBanner";

import { useBulkDelete } from "@hooks/useBulkDelete";
import { useExportSelectedCsv } from "@hooks/useExportSelectedCsv";
import { useSeleccionFilas } from "@hooks/useSeleccionFilas";
import { listaEstados } from "@copy/common";

import { sucursalApi } from "../api/sucursales.api";

import ListaSucursalesHeader from "./components/ListaSucursalesHeader";
import ListaSucursalesFiltros from "./components/ListaSucursalesFiltros";
import ListaSucursalesTabla from "./components/ListaSucursalesTabla";

import { useGetSucursales } from "./hooks/useGetSucursales";
import { useSucursalRowActions } from "./hooks/useSucursalRowActions";
import { SUCURSALES_CSV_COLUMNS } from "./listaSucursales.csv";

const ESTADOS_LISTA = listaEstados({ singular: 'sucursal', plural: 'sucursales', genero: 'f' });

const PAGE_LIMIT = 10;

const renderCard = (item, { selected, onToggle, actions, onClick }) => {
  const nombre = item.nombre || "Sin nombre";
  const punto = item.puntoEntrega || {};
  const direccion =
    punto.nombreCalle || punto.numeroCalle
      ? `${punto.nombreCalle || ""} ${punto.numeroCalle || ""}`.trim()
      : "Sin dirección";
  const provincia = punto.localidad?.provincia?.nombre || "Sin provincia";
  const telefono = item.prefijo
    ? `${item.prefijo} ${item.telefono || ""}`.trim()
    : item.telefono || "Sin teléfono";

  return (
    <ListCard
      title={nombre}
      selected={selected}
      onToggle={onToggle}
      selectLabel={`Seleccionar ${nombre}`}
      actions={actions}
      onClick={onClick}
      lines={[
        { label: "Dirección", value: direccion },
        { label: "Provincia", value: provincia },
        { label: "Teléfono", value: telefono },
      ]}
    />
  );
};

const ListaSucursales = () => {
  const {
    data,
    isError,
    isLoading,
    refetchSucursales,
    setPage,
    setFilters,
    clearFilters,
    params: { filters, page },
  } = useGetSucursales(PAGE_LIMIT);

  // Remontar los filtros al limpiar: su form es interno y conservaría los valores viejos.
  const [filtrosKey, setFiltrosKey] = useState(0);
  const handleClearFilters = () => {
    clearFilters();
    setFiltrosKey((k) => k + 1);
  };

  const { selectedIds, seleccionados, onToggle, onToggleAll, limpiar } = useSeleccionFilas(data.results);

  const { exportarSeleccionados } = useExportSelectedCsv({
    columns: SUCURSALES_CSV_COLUMNS,
    entidad: "sucursales-seleccionadas",
    entidadLabel: "sucursales",
  });

  const queryClient = useQueryClient();
  const { confirmBulkDelete } = useBulkDelete({
    deleteFn: (id) => sucursalApi.delete(id),
    singular: "sucursal",
    plural: "sucursales",
    getLabel: (item) => item.nombre || "Sin nombre",
    onSettled: () => {
      refetchSucursales();
      queryClient.invalidateQueries({ queryKey: catalogoKeys.sucursales });
      limpiar();
    },
  });

  const { getActions, verDetalle } = useSucursalRowActions(refetchSucursales);

  return (
    <PageContainer>
      <ListaSucursalesHeader />

      <ListaSucursalesFiltros
        key={filtrosKey}
        onFiltersChange={setFilters}
        resultsCount={data.total}
      />

      <SelectionBanner
        count={selectedIds.size}
        singular="sucursal seleccionada"
        plural="sucursales seleccionadas"
        onClear={limpiar}
        onExport={() => exportarSeleccionados(data.results, selectedIds)}
        onDelete={() => confirmBulkDelete(seleccionados)}
      />

      <ListContainer>
        <ResponsiveList
          items={data.results}
          selectedIds={selectedIds}
          onToggle={onToggle}
          getActions={(item) => (
            <RowActionsMenu
              ariaLabel={`Acciones de ${item.nombre || "Sin nombre"}`}
              actions={getActions(item)}
            />
          )}
          renderCard={(item, ctx) => renderCard(item, { ...ctx, onClick: () => verDetalle(item) })}
          onLoading={{ show: isLoading, description: "Cargando sucursales..." }}
          onError={{
            show: isError,
            onClick: refetchSucursales,
            title: ESTADOS_LISTA.error,
          }}
          onEmptyData={{
            show: data.total === 0 && Object.keys(filters).length === 0,
            title: ESTADOS_LISTA.vacioTitulo,
            description: ESTADOS_LISTA.vacioDescripcion,
          }}
          onEmptyFiltersData={{
            show: data.total === 0 && Object.keys(filters).length > 0,
            title: ESTADOS_LISTA.sinResultadosTitulo,
            description: ESTADOS_LISTA.sinResultadosDescripcion,
            onClick: handleClearFilters,
          }}
        >
          <ListaSucursalesTabla
            items={data.results}
            selectedIds={selectedIds}
            onToggle={onToggle}
            onToggleAll={onToggleAll}
            onRefresh={refetchSucursales}
          />
        </ResponsiveList>
      </ListContainer>

      <ListFooter
        total={data.total}
        page={page}
        pageSize={PAGE_LIMIT}
        onPageChange={setPage}
        onRefresh={refetchSucursales}
        isLoading={isLoading}
      />
    </PageContainer>
  );
};

export default ListaSucursales;
