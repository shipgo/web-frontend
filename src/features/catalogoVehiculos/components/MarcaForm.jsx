import { Box, Button, Card, Group, Stack, TextInput, Title } from "@mantine/core";
import { IconTag } from "@tabler/icons-react";

import PageFooter from "@components/PageFooter";
import { useFieldSize } from "@components/useFieldSize";
import { useIsMobile } from "@hooks/useIsMobile";
import { useConfirmarSalida } from "@hooks/useConfirmarSalida";
import { notificarFormularioInvalido } from "@utils/notificarFormularioInvalido";

/**
 * Formulario reutilizable de crear/editar Marca (`MarcaReqDTO { nombre }`,
 * `ENDPOINTS.md` §11). Entidad de un solo campo — mismo patrón de
 * `SucursalForm`/`VehiculoForm` (footer canónico `SHG-FE-036`, confirm al
 * cancelar con cambios sin guardar).
 *
 * @param {Object} props
 * @param {Object} props.form - Instancia de useForm de Mantine
 * @param {Function} props.onSubmit
 * @param {boolean} props.loading
 * @param {Function} props.onCancel
 * @param {boolean} [props.isEdit]
 */
const MarcaForm = ({ form, onSubmit, loading, onCancel, isEdit = false }) => {
  const size = useFieldSize();
  const isMobile = useIsMobile();

  const confirmarSalida = useConfirmarSalida(onCancel, { fullScreen: isMobile });
  const handleCancel = () => confirmarSalida(form.isDirty());

  return (
    <Box pos="relative">
      <form onSubmit={form.onSubmit(onSubmit, notificarFormularioInvalido)} noValidate>
        <Card>
          <Stack gap="md">
            <Group gap="0.75rem">
              <IconTag size={20} />
              <Title order={4}>Información de la marca</Title>
            </Group>

            <TextInput
              size={size}
              label="Nombre"
              placeholder="Ej: Mercedes-Benz"
              leftSection={<IconTag size={18} />}
              required
              {...form.getInputProps("nombre")}
            />
          </Stack>
        </Card>
        {/* El footer va dentro del `<form>`: mientras guarda, el botón deshabilitado frena a Enter. */}
        <PageFooter>
          <Button variant="light" color="red" onClick={handleCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading}>
            {isEdit ? "Guardar cambios" : "Crear marca"}
          </Button>
        </PageFooter>
      </form>
    </Box>
  );
};

export default MarcaForm;
