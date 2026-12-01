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
import ListaMarcasFiltros from "./components/ListaMarcasFiltros";
import ListaMarcasTabla from "./components/ListaMarcasTabla";
import { useDeleteMarca } from "./hooks/useDeleteMarca";

import { useGetMarcas } from "./hooks/useGetMarcas";
import { MARCAS_CSV_COLUMNS } from "./listaMarcas.csv";

const ESTADOS_LISTA = listaEstados({ singular: 'marca', plural: 'marcas', genero: 'f' });

const PAGE_LIMIT = 10;

const renderCard = (item, { actions }) => (
  <ListCard title={item.nombre || "Sin nombre"} actions={actions} />
);

const ListaMarcas = () => {
  const {
    data,
    isError,
    isLoading,
    refetchMarcas,
    fetchExportRows,
    setPage,
    setFilters,
    clearFilters,
    params: { filters, page },
  } = useGetMarcas(PAGE_LIMIT);

  const { exportar, isExporting } = useCsvExport({
    fetchRows: fetchExportRows,
    columns: MARCAS_CSV_COLUMNS,
    entidad: "marcas",
    entidadLabel: "marcas",
  });

  const [, navigate] = useLocation();
  const { openDeleteModal } = useDeleteMarca(refetchMarcas);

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
          onClick: () => navigate(`/marcas/${item.id}/editar`),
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
        active="marcas"
        title="Marcas"
        subtitle="Administrá las marcas de vehículos"
        createLabel="Crear marca"
        createHref="/marcas/crear"
        onExportCsv={exportar}
        isExporting={isExporting}
        exportDisabled={isLoading || isError}
      />

      <ListaMarcasFiltros key={filtrosKey} onFiltersChange={setFilters} />

      <ListContainer>
        <ResponsiveList
          items={data.results}
          getActions={getActions}
          renderCard={renderCard}
          onLoading={{ show: isLoading, description: "Cargando marcas..." }}
          onError={{
            show: isError,
            onClick: refetchMarcas,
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
          <ListaMarcasTabla items={data.results} getActions={getActions} />
        </ResponsiveList>
      </ListContainer>

      <ListFooter
        total={data.total}
        page={page}
        pageSize={PAGE_LIMIT}
        onPageChange={setPage}
        onRefresh={refetchMarcas}
        isLoading={isLoading}
      />
    </PageContainer>
  );
};

export default ListaMarcas;
