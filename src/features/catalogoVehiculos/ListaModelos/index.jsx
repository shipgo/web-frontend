import { useState } from "react";

import PageContainer from "@components/PageContainer";
import ResponsiveList from "@components/ResponsiveList";
import ListCard from "@components/ListCard";
import ListContainer from "@components/ListContainer";
import ListFooter from "@components/ListFooter";
import RowActionsMenu from "@components/RowActionsMenu";

import { useCsvExport } from "@hooks/useCsvExport";
import { listaEstados } from "@copy/common";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import { useLocation } from "wouter";

import CatalogoVehiculosHeader from "../components/CatalogoVehiculosHeader";
import ListaModelosFiltros from "./components/ListaModelosFiltros";
import ListaModelosTabla from "./components/ListaModelosTabla";
import { useDeleteModelo } from "./hooks/useDeleteModelo";

import { useGetModelos } from "./hooks/useGetModelos";
import { MODELOS_CSV_COLUMNS } from "./listaModelos.csv";

const ESTADOS_LISTA = listaEstados({ singular: 'modelo', plural: 'modelos', genero: 'm' });

const PAGE_LIMIT = 10;

const renderCard = (item, { actions }) => (
  <ListCard
    title={item.nombre || "Sin nombre"}
    actions={actions}
    lines={[
      { label: "Marca", value: item.marca?.nombre || "Sin marca" },
      { label: "Año", value: item.anio ?? "Sin año" },
    ]}
  />
);

const ListaModelos = () => {
  const {
    data,
    isError,
    isLoading,
    refetchModelos,
    fetchExportRows,
    setPage,
    setFilters,
    clearFilters,
    params: { filters, page },
  } = useGetModelos(PAGE_LIMIT);

  const { exportar, isExporting } = useCsvExport({
    fetchRows: fetchExportRows,
    columns: MODELOS_CSV_COLUMNS,
    entidad: "modelos",
    entidadLabel: "modelos",
  });

  const [, navigate] = useLocation();
  const { openDeleteModal } = useDeleteModelo(refetchModelos);

  // "Limpiar filtros" (vacío con filtros) también remonta el formulario de filtros:
  // si no, los campos conservarían los valores viejos.
  const [filtrosKey, setFiltrosKey] = useState(0);
  const handleClearFilters = () => {
    clearFilters();
    setFiltrosKey((key) => key + 1);
  };

  const getActions = (item) => (
    <RowActionsMenu
      ariaLabel={`Acciones de ${item.nombre || "Sin nombre"}`}
      actions={[
        {
          label: "Editar",
          icon: <IconEdit size={18} />,
          onClick: () => navigate(`/modelos/${item.id}/editar`),
        },
        {
          label: "Eliminar",
          color: "red",
          dividerBefore: true,
          icon: <IconTrash size={18} />,
          onClick: () => openDeleteModal(item),
        },
      ]}
    />
  );

  return (
    <PageContainer>
      <CatalogoVehiculosHeader
        active="modelos"
        title="Modelos"
        subtitle="Administrá los modelos de vehículos"
        createLabel="Crear modelo"
        createHref="/modelos/crear"
        onExportCsv={exportar}
        isExporting={isExporting}
        exportDisabled={isLoading || isError}
      />

      <ListaModelosFiltros
        key={filtrosKey}
        onFiltersChange={setFilters}
        resultsCount={data.total}
      />

      <ListContainer>
        <ResponsiveList
          items={data.results}
          getActions={getActions}
          renderCard={renderCard}
          onLoading={{ show: isLoading, description: "Cargando modelos..." }}
          onError={{
            show: isError,
            onClick: refetchModelos,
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
          <ListaModelosTabla items={data.results} getActions={getActions} />
        </ResponsiveList>
      </ListContainer>

      <ListFooter
        total={data.total}
        page={page}
        pageSize={PAGE_LIMIT}
        onPageChange={setPage}
        onRefresh={refetchModelos}
        isLoading={isLoading}
      />
    </PageContainer>
  );
};

export default ListaModelos;
