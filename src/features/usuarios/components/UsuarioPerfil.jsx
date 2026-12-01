import { Stack } from "@mantine/core";
import {
  IconCalendar,
  IconId,
  IconMapPin,
  IconUser,
} from "@tabler/icons-react";

import { DetailSections, DetailSummaryCard } from "@components";
import { API_URLS } from "@constants/apiUrls";
import { toLocalDate } from "@utils/dates";
import { rolBadge } from "@domain/roles";
import { iniciales, nombreCompleto, tieneNombre } from "@domain/usuario";

const fecha = (valor) => (valor ? toLocalDate(valor) : null);

const getSections = (usuario) => [
  {
    value: "personal",
    title: "Información personal",
    subtitle: "Documento y datos personales",
    icon: <IconUser size={24} />,
    items: [
      {
        icon: <IconUser size={16} />,
        label: "Nombre completo",
        value: tieneNombre(usuario) ? nombreCompleto(usuario) : null,
      },
      {
        icon: <IconId size={16} />,
        label: "Tipo de documento",
        value: usuario.tipoDocumento?.nombre,
      },
      { icon: <IconId size={16} />, label: "DNI", value: usuario.dni },
      { icon: <IconUser size={16} />, label: "Sexo", value: usuario.sexo?.nombre },
      {
        icon: <IconCalendar size={16} />,
        label: "Fecha de nacimiento",
        value: fecha(usuario.fechaNacimiento),
      },
    ],
  },
  {
    value: "direccion",
    title: "Dirección",
    subtitle: "Domicilio del usuario",
    icon: <IconMapPin size={24} />,
    items: [
      {
        icon: <IconMapPin size={16} />,
        label: "Calle",
        value:
          usuario.nombreCalle && usuario.numeroCalle
            ? `${usuario.nombreCalle} ${usuario.numeroCalle}`
            : null,
      },
      {
        icon: <IconMapPin size={16} />,
        label: "Localidad",
        value: usuario.localidad?.nombre,
      },
      {
        icon: <IconMapPin size={16} />,
        label: "Provincia",
        value: usuario.localidad?.provincia?.nombre,
      },
    ],
  },
];

/**
 * Perfil/detalle de un usuario: tarjeta resumen y secciones.
 * @param {Object} props
 * @param {Object} props.usuario - Datos del usuario a mostrar
 */
const UsuarioPerfil = ({ usuario }) => {
  const fullName = nombreCompleto(usuario, "Sin nombre");

  return (
    <Stack>
      <DetailSummaryCard
        title={fullName}
        badge={(usuario.authorities ?? []).map(rolBadge)}
        subtitle={`@${usuario.username}`}
        avatar={{
          src: usuario.profile ? `/api${API_URLS.FILES_URL}/${usuario.profile}` : null,
          initials: iniciales(usuario) || "U",
          alt: fullName,
        }}
        items={[
          { label: "Email", value: usuario.email, wide: true },
          {
            label: "Teléfono",
            value:
              usuario.prefijo && usuario.telefono
                ? `${usuario.prefijo} ${usuario.telefono}`
                : null,
          },
          { label: "Sucursal", value: usuario.sucursal?.nombre },
          { label: "Fecha de registro", value: fecha(usuario.fechaCreacion) },
        ]}
      />

      <DetailSections sections={getSections(usuario)} />
    </Stack>
  );
};

export default UsuarioPerfil;
