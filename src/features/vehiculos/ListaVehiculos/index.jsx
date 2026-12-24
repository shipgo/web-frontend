import { useState } from "react";

import PageContainer from "@components/PageContainer";
import ListContainer from "@components/ListContainer";
import ListFooter from "@components/ListFooter";
import SelectionBanner from "@components/SelectionBanner";

import { vehiculoApi } from "@api";
import { useBulkDelete } from "@hooks/useBulkDelete";
import { useCsvExport } from "@hooks/useCsvExport";
import { useExportSelectedCsv } from "@hooks/useExportSelectedCsv";
import { useSeleccionFilas } from "@hooks/useSeleccionFilas";
import { listaEstados } from "@copy/common";

import ListaVehiculosHeader from "./components/ListaVehiculosHeader";
import ListaVehiculosFiltros from "./components/ListaVehiculosFiltros";
import ListaVehiculosTabla from "./components/ListaVehiculosTabla";
import ListaVehiculosCards from "./components/ListaVehiculosCards";

import { useGetVehiculos } from "./hooks/useGetVehiculos";
import { VEHICULOS_CSV_COLUMNS } from "./listaVehiculos.csv";

const ESTADOS_LISTA = listaEstados({ singular: 'vehículo', plural: 'vehículos', genero: 'm' });

const PAGE_LIMIT = 10;

const ListaVehiculos = () => {
  const {
    data,
    isError,
    isLoading,
    refetchVehiculos,
    fetchExportRows,
    setPage,
    setFilters,
    clearFilters,
    params: { filters, page },
  } = useGetVehiculos(PAGE_LIMIT);

  // Remontar los filtros: su form es interno y, sin esto, los campos conservarían los
  // valores viejos y su debounce los volvería a aplicar.
  const [filtrosKey, setFiltrosKey] = useState(0);
  const handleClearFilters = () => {
    clearFilters();
    setFiltrosKey((k) => k + 1);
  };

  const { exportar, isExporting } = useCsvExport({
    fetchRows: fetchExportRows,
    columns: VEHICULOS_CSV_COLUMNS,
    entidad: "vehiculos",
    entidadLabel: "vehículos",
  });

  const { selectedIds, seleccionados, onToggle, onToggleAll, limpiar } = useSeleccionFilas(data.results);

  const { exportarSeleccionados } = useExportSelectedCsv({
    columns: VEHICULOS_CSV_COLUMNS,
    entidad: "vehiculos-seleccionados",
    entidadLabel: "vehículos",
  });

  const { confirmBulkDelete } = useBulkDelete({
    deleteFn: (id) => vehiculoApi.delete(id),
    singular: "vehículo",
    plural: "vehículos",
    getLabel: (item) => item.patente || `vehículo #${item.id}`,
    onSettled: () => {
      refetchVehiculos();
      limpiar();
    },
  });

  return (
    <PageContainer>
      <ListaVehiculosHeader
        onExportCsv={exportar}
        isExporting={isExporting}
        exportDisabled={isLoading || isError}
      />

      <ListaVehiculosFiltros
        key={filtrosKey}
        onFiltersChange={setFilters}
        disabled={isLoading}
        resultsCount={data.total}
      />

      <SelectionBanner
        count={selectedIds.size}
        singular="vehículo seleccionado"
        plural="vehículos seleccionados"
        onClear={limpiar}
        onExport={() => exportarSeleccionados(data.results, selectedIds)}
        onDelete={() => confirmBulkDelete(seleccionados)}
      />

      <ListContainer>
        <ListaVehiculosCards
          items={data.results}
          selectedIds={selectedIds}
          onToggle={onToggle}
          onRefresh={refetchVehiculos}
          onLoading={{ show: isLoading, description: "Cargando vehículos..." }}
          onError={{
            show: isError,
            onClick: refetchVehiculos,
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
          <ListaVehiculosTabla
            items={data.results}
            selectedIds={selectedIds}
            onToggle={onToggle}
            onToggleAll={onToggleAll}
            onRefresh={refetchVehiculos}
          />
        </ListaVehiculosCards>
      </ListContainer>

      <ListFooter
        total={data.total}
        page={page}
        pageSize={PAGE_LIMIT}
        onPageChange={setPage}
        onRefresh={refetchVehiculos}
        isLoading={isLoading}
      />
    </PageContainer>
  );
};

export default ListaVehiculos;
