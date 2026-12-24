import {
  Box,
  Button,
  Card,
  Group,
  LoadingOverlay,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  TextInput,
  Title,
} from "@mantine/core";
import { IconCalendar, IconCar, IconTag } from "@tabler/icons-react";

import PageFooter from "@components/PageFooter";
import { useFieldSize } from "@components/useFieldSize";
import { useIsMobile } from "@hooks/useIsMobile";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";
import { useAvisoDeError, useMarcas } from "@hooks/useCatalogos";
import { notificarFormularioInvalido } from "@utils/notificarFormularioInvalido";

const currentYear = new Date().getFullYear();

/**
 * Formulario reutilizable de crear/editar Modelo (`ModeloReqDTO { nombre,
 * marcaID, anio }`, `ENDPOINTS.md` §12). Igual patrón de `VehiculoForm`
 * (select de marca desde el catálogo + footer canónico `SHG-FE-036`).
 *
 * @param {Object} props
 * @param {Object} props.form - Instancia de useForm de Mantine
 * @param {Function} props.onSubmit
 * @param {boolean} props.loading
 * @param {Function} props.onCancel
 * @param {boolean} [props.isEdit]
 */
const ModeloForm = ({ form, onSubmit, loading, onCancel, isEdit = false }) => {
  const { opciones: marcas, error: errorMarcas, isLoading: catalogsLoading } = useMarcas();
  useAvisoDeError(errorMarcas, "No se pudieron cargar las marcas");

  const size = useFieldSize();
  const isMobile = useIsMobile();

  const confirmarSalida = useConfirmarSalida(onCancel, { fullScreen: isMobile });
  const handleCancel = () => confirmarSalida(form.isDirty());

  return (
    <Box pos="relative">
      <LoadingOverlay
        visible={catalogsLoading}
        overlayProps={{ blur: 2 }}
        loaderProps={{ type: "bars" }}
      />

      <form onSubmit={form.onSubmit(onSubmit, notificarFormularioInvalido)} noValidate>
        <Card>
          <Stack gap="md">
            <Group gap="0.75rem">
              <IconCar size={20} />
              <Title order={4}>Información del modelo</Title>
            </Group>

            <TextInput
              size={size}
              label="Nombre"
              placeholder="Ej: Sprinter"
              leftSection={<IconCar size={18} />}
              required
              {...form.getInputProps("nombre")}
            />

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <Select
                size={size}
                label="Marca"
                placeholder="Seleccioná una marca"
                data={marcas}
                searchable
                leftSection={<IconTag size={18} />}
                required
                {...form.getInputProps("marcaID")}
              />

              <NumberInput
                size={size}
                label="Año"
                placeholder={`Ej: ${currentYear}`}
                leftSection={<IconCalendar size={18} />}
                min={1900}
                max={currentYear + 1}
                // Sin clamp silencioso: un año fuera de rango se muestra como error
                // inline ("El año debe ser mayor o igual a 1900", etc.) en vez de corregirse solo.
                clampBehavior="none"
                required
                {...form.getInputProps("anio")}
              />
            </SimpleGrid>
          </Stack>
        </Card>
        {/* El footer va dentro del `<form>` para que Enter envíe (submit nativo). */}
        <PageFooter>
          <Button variant="light" color="red" onClick={handleCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Guardar cambios" : "Crear modelo"}
          </Button>
        </PageFooter>
      </form>
    </Box>
  );
};

export default ModeloForm;
