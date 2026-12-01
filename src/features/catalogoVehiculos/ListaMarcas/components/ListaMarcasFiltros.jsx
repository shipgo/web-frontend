import { useForm } from "@mantine/form";
import { useDebouncedCallback } from "@mantine/hooks";
import { TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

import FiltersCard from "@components/FiltersCard";
import { useFieldSize } from "@components/useFieldSize";

const DEFAULT_VALUES = { nombre: "" };

const formatValues = (values) =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => !!value)
      .map(([key, value]) => [key, { label: key, values: value }])
  );

const ListaMarcasFiltros = ({ onFiltersChange }) => {
  const size = useFieldSize();

  const debounceChange = useDebouncedCallback((values) => {
    onFiltersChange(formatValues(values));
  }, 500);

  const form = useForm({
    mode: "controlled",
    initialValues: DEFAULT_VALUES,
    onValuesChange: debounceChange,
  });

  return (
    <FiltersCard
      search={
        <TextInput
          {...form.getInputProps("nombre")}
          flex={1}
          size={size}
          label="Nombre"
          placeholder="Ej: Mercedes-Benz"
          rightSection={<IconSearch size={18} />}
        />
      }
    />
  );
};

export default ListaMarcasFiltros;
