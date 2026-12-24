import {
  Box,
  Button,
  Card,
  Grid,
  Group,
  LoadingOverlay,
  Select,
  SimpleGrid,
  Stack,
  Title,
  TextInput,
} from "@mantine/core";
import {
  IconBuilding,
  IconPhone,
  IconMapPin,
  IconMail,
} from "@tabler/icons-react";

import PageFooter from "@components/PageFooter";
import { useFieldSize } from "@components/useFieldSize";
import { useIsMobile } from "@hooks/useIsMobile";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";
import { useAvisoDeError, useLocalidades, useProvincias } from "@hooks/useCatalogos";
import { filterIgnoreAccents } from "@utils/text";
import { notificarFormularioInvalido } from "@utils/notificarFormularioInvalido";

/**
 * Componente de formulario reutilizable para crear/editar sucursales
 * @param {Object} props
 * @param {Object} props.form - Instancia de useForm de Mantine
 * @param {Function} props.onSubmit - Función a ejecutar al enviar el formulario
 * @param {boolean} props.loading - Estado de carga del submit
 * @param {Function} props.onCancel - Función para cancelar
 * @param {boolean} props.isEdit - Si es modo edición o creación
 * @param {import('react').ReactNode} [props.beforeSections] - Cards extra antes de
 *   "Información de la sucursal" (onboarding de empresa, SHG-FE-116).
 * @param {string} [props.submitLabel] - Texto del botón de submit (por defecto
 *   "Crear sucursal" / "Guardar cambios").
 * @param {boolean} [props.hideCancel] - Oculta "Cancelar" (onboarding: no hay a
 *   dónde volver; el logout está en el header).
 */
const SucursalForm = ({
  form,
  onSubmit,
  loading,
  onCancel,
  isEdit = false,
  beforeSections = null,
  submitLabel,
  hideCancel = false,
}) => {
  const size = useFieldSize();
  const isMobile = useIsMobile();
  const { opciones: provincias, error: errorProvincias, isLoading: catalogsLoading } = useProvincias();
  const { opciones: localidades, error: errorLocalidades } = useLocalidades(form.values.provinciaID);
  useAvisoDeError(errorProvincias, "No se pudieron cargar las provincias");
  useAvisoDeError(errorLocalidades, "No se pudieron cargar las localidades");

  // Cancelar con confirmación si hay cambios sin guardar — mismo criterio que el
  // `Footer` de Vehículos/Usuarios (SHG-FE-034/033).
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
        <Stack gap="lg">
          {beforeSections}

          {/* Información de la Sucursal */}
          <Card>
            <Stack gap="md">
              <Group gap="0.75rem">
                <IconBuilding size={20} />
                <Title order={4}>Información de la sucursal</Title>
              </Group>

              <TextInput
                size={size}
                label="Nombre"
                placeholder="Ej: Sucursal Centro"
                leftSection={<IconBuilding size={18} />}
                required
                {...form.getInputProps("nombre")}
              />

              <Grid>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput
                  size={size}
                  label="Prefijo"
                  placeholder="Ej: 351"
                  leftSection={<IconPhone size={18} />}
                  required
                  {...form.getInputProps("prefijo")}
                />
                </Grid.Col>

                <Grid.Col span={{ base: 12, sm: 6 }}>
                <TextInput
                  size={size}
                  label="Teléfono"
                  placeholder="Ej: 3511234567"
                  leftSection={<IconPhone size={18} />}
                  required
                  {...form.getInputProps("telefono")}
                />
                </Grid.Col>
              </Grid>

              <TextInput
                size={size}
                label="Email"
                placeholder="Ej: sucursal@empresa.com"
                type="email"
                leftSection={<IconMail size={18} />}
                {...form.getInputProps("email")}
              />
            </Stack>
          </Card>

          {/* Dirección */}
          <Card>
            <Stack gap="md">
              <Group gap="0.75rem">
                <IconMapPin size={20} />
                <Title order={4}>Dirección</Title>
              </Group>

              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  size={size}
                  label="Calle"
                  placeholder="Ej: Av. Colón"
                  leftSection={<IconMapPin size={18} />}
                  required
                  {...form.getInputProps("nombreCalle")}
                />

                <TextInput
                  size={size}
                  label="Número"
                  placeholder="Ej: 1234"
                  leftSection={<IconMapPin size={18} />}
                  required
                  {...form.getInputProps("numeroCalle")}
                />
              </SimpleGrid>

              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <Select
                  size={size}
                  label="Provincia"
                  placeholder="Seleccioná una provincia"
                  data={provincias}
                  searchable
                  filter={filterIgnoreAccents}
                  leftSection={<IconMapPin size={18} />}
                  required
                  {...form.getInputProps("provinciaID")}
                  onChange={(value) => {
                    form.setFieldValue("provinciaID", value);
                    form.setFieldValue("localidadID", null);
                  }}
                />

                <Select
                  size={size}
                  label="Localidad"
                  placeholder="Seleccioná una localidad"
                  data={localidades}
                  searchable
                  filter={filterIgnoreAccents}
                  leftSection={<IconMapPin size={18} />}
                  disabled={!form.values.provinciaID}
                  required
                  {...form.getInputProps("localidadID")}
                />
              </SimpleGrid>
            </Stack>
          </Card>
        </Stack>
        {/* Footer canónico (`SHG-FE-036`): el slot vive en `AppShell.footer`; va
            dentro del `<form>` para que Enter envíe (submit nativo). */}
        <PageFooter>
          {!hideCancel && (
            <Button
              variant="light"
              color="red"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </Button>
          )}
          <Button type="submit" loading={loading}>
            {submitLabel ?? (isEdit ? "Guardar cambios" : "Crear sucursal")}
          </Button>
        </PageFooter>
      </form>
    </Box>
  );
};

export default SucursalForm;

