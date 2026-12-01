import { useLocation, useParams } from "wouter";
import { Button } from "@mantine/core";
import { IconEdit, IconKey } from "@tabler/icons-react";

import PageContainer from "@components/PageContainer";
import PageBreadcrumbsHeader from "@components/PageBreadcrumbsHeader";
import ScreenContainer from "@components/ScreenContainer";
import StickyActionBar, { STICKY_ACTION_BAR_HEIGHT } from "@components/StickyActionBar";
import { colorTextoAccion } from "@components/colorTextoAccion";
import { useIsMobile } from "@hooks/useIsMobile";
import { useAuthStore } from "@stores/auth.store";
import { isNotFoundError } from "@utils/httpErrors";
import { canManageUsuario } from "../utils";
import UsuarioPerfil from "../components/UsuarioPerfil";
import { usePasswordReset } from "../hooks/usePasswordReset";
import { useUsuarioDetalle } from "./hooks/useUsuarioDetalle";

const DetalleUsuario = () => {
  const { id } = useParams();
  const [, navigate] = useLocation();
  const { usuarioQuery } = useUsuarioDetalle(id);
  const { data: usuario, isPending, isError, error, refetch } = usuarioQuery;
  const notFound = isError && isNotFoundError(error);

  const isMobile = useIsMobile();
  const { confirmReset } = usePasswordReset();
  const currentUser = useAuthStore((state) => state.user);

  // Sin usuario en pantalla (cargando o con error) no se ofrece ninguna acción.
  const puedeGestionar =
    !isError && Boolean(usuario) && canManageUsuario(currentUser, usuario);
  const hayBarra = isMobile && puedeGestionar;

  const handleEdit = () => {
    navigate(`~/usuarios/${id}/editar`);
  };

  return (
    <PageContainer pb={hayBarra ? STICKY_ACTION_BAR_HEIGHT + 16 : undefined}>
      <PageBreadcrumbsHeader entidad="Usuarios" accion="Detalle de usuario">
        {!isMobile && puedeGestionar && (
          <>
            <Button leftSection={<IconEdit size={18} />} onClick={handleEdit}>
              Editar
            </Button>
            <Button
              variant="light"
              color="orange"
              c={colorTextoAccion("orange")}
              leftSection={<IconKey size={18} />}
              onClick={() => confirmReset(usuario)}
            >
              Restablecer contraseña
            </Button>
          </>
        )}
      </PageBreadcrumbsHeader>

      <ScreenContainer
        onLoading={{ show: isPending, description: "Cargando usuario..." }}
        onNotFound={{
          show: notFound || (!isPending && !isError && !usuario),
          recurso: "Usuario",
          listaHref: "~/usuarios",
          listaLabel: "Volver a usuarios",
        }}
        onError={{
          show: isError && !notFound,
          title: "No se pudo cargar el usuario",
          description: "No pudimos cargar el usuario. Probá de nuevo en unos minutos.",
          onClick: refetch,
        }}
      >
        {usuario && <UsuarioPerfil usuario={usuario} />}
      </ScreenContainer>

      {hayBarra && (
        <StickyActionBar
          fixed
          label="Editar"
          icon={<IconEdit size={18} />}
          onClick={handleEdit}
          actions={[
            {
              label: "Restablecer contraseña",
              icon: <IconKey size={18} />,
              color: "orange",
              onClick: () => confirmReset(usuario),
            },
          ]}
        />
      )}
    </PageContainer>
  );
};

export default DetalleUsuario;
