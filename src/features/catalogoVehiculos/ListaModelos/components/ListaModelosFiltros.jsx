import { useEffect } from "react";

import { useForm } from "@mantine/form";
import { useDebouncedCallback } from "@mantine/hooks";
import { NumberInput, Select, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

import FiltersCard from "@components/FiltersCard";
import { useFieldSize } from "@components/useFieldSize";

import { useMarcas } from "@hooks/useCatalogos";

const DEFAULT_VALUES = { nombre: "", marcaId: null, anio: "" };

const formatValues = (values) =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => value !== "" && value !== null && value !== undefined)
      .map(([key, value]) => [key, { label: key, values: value }])
  );

const ListaModelosFiltros = ({ onFiltersChange, resultsCount }) => {
  const size = useFieldSize();
  const { opciones: marcas, error: errorMarcas } = useMarcas();

  useEffect(() => {
    if (errorMarcas) console.error("Error cargando marcas:", errorMarcas);
  }, [errorMarcas]);

  const debounceChange = useDebouncedCallback((values) => {
    onFiltersChange(formatValues(values));
  }, 500);

  const form = useForm({
    mode: "controlled",
    initialValues: DEFAULT_VALUES,
    onValuesChange: debounceChange,
  });

  const handleClear = () => {
    form.reset();
    onFiltersChange({});
  };

  const nombreField = (
    <TextInput
      {...form.getInputProps("nombre")}
      flex={1}
      size={size}
      label="Nombre"
      placeholder="Ej: Sprinter"
      rightSection={<IconSearch size={18} />}
    />
  );

  const marcaField = (
    <Select
      {...form.getInputProps("marcaId")}
      flex={1}
      size={size}
      label="Marca"
      placeholder="Todas las marcas"
      data={marcas}
      searchable
      clearable
    />
  );

  const anioField = (
    <NumberInput
      {...form.getInputProps("anio")}
      flex={1}
      size={size}
      label="Año"
      placeholder="Ej: 2020"
    />
  );

  return (
    <FiltersCard
      search={nombreField}
      activeCount={Object.keys(formatValues(form.values)).length}
      resultsCount={resultsCount}
      onClear={handleClear}
    >
      {marcaField}
      {anioField}
    </FiltersCard>
  );
};

export default ListaModelosFiltros;
