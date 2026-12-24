import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { isNotFoundError } from '@utils/httpErrors';

/**
 * Carga de una entidad por id para las pantallas de detalle y edición (FE-30).
 *
 * `estados` son las props de carga, "no encontrado", error y vacío para
 * `<ScreenContainer {...estados}>`.
 *
 * - Detalle: `refetch` actualiza los datos sin volver a la pantalla de carga.
 *   "Reintentar" (después de un error) sí la muestra.
 * - Edición (`alCargar`): la entidad se vuelca en el formulario una sola vez
 *   por id; una relectura posterior no pisa lo que escribió el usuario. `data`
 *   recién aparece cuando el formulario ya tiene los valores. Con el dato ya
 *   en pantalla, una relectura fallida no lo saca (se perdería lo escrito).
 *
 * No se conserva caché al salir (`gcTime: 0`): un formulario nunca arranca con
 * un dato viejo.
 *
 * @param {Object} recurso - `{ clave, nombre, femenino?, listaHref, listaLabel }`;
 *   `nombre` en singular y minúscula (ej: "envío").
 * @param {string} id
 * @param {(id: string) => Promise<object>} fetcher
 * @param {Object} [options]
 * @param {boolean} [options.edicion] - no relee mientras se edita.
 * @param {(data: object) => void} [options.alCargar] - implica `edicion`.
 * @returns `releyendo` es `true` mientras hay un pedido en curso.
 */
export const useEntidad = (recurso, id, fetcher, { edicion = false, alCargar } = {}) => {
  const { clave, nombre, femenino = false, listaHref, listaLabel } = recurso;
  const sinRelectura = edicion || Boolean(alCargar);

  const query = useQuery({
    queryKey: [clave, sinRelectura ? 'edicion' : 'detalle', id],
    queryFn: async () => (await fetcher(id)) ?? null,
    enabled: Boolean(id),
    gcTime: 0,
    retry: false,
    // Sin conexión tiene que fallar (y avisar), no quedar en pausa.
    networkMode: 'always',
    ...(sinRelectura && { staleTime: Infinity, refetchOnReconnect: false }),
  });

  const [aplicado, setAplicado] = useState(null);
  const yaAplicado = aplicado?.id === id;

  useEffect(() => {
    if (!alCargar || !query.data || yaAplicado) return;
    alCargar(query.data);
    setAplicado({ id, data: query.data });
    // `alCargar` cambia en cada render: sólo importan el dato y el id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data, id, yaAplicado]);

  const esNoEncontrado = query.isError && isNotFoundError(query.error);

  useEffect(() => {
    if (query.error && !isNotFoundError(query.error)) {
      console.error(`Error cargando ${nombre}:`, query.error);
    }
  }, [query.error, nombre]);

  let data = query.data ?? null;
  if (alCargar) data = yaAplicado ? aplicado.data : null;

  // En edición, una relectura fallida no desmonta el formulario ya cargado.
  const conservaDato = sinRelectura && data !== null;
  const fallo = query.isError && !conservaDato;

  const cargando =
    query.isPending ||
    (fallo && query.isFetching) ||
    Boolean(alCargar && query.data && !yaAplicado);
  const noEncontrado = !cargando && fallo && esNoEncontrado;
  const error = !cargando && fallo && !esNoEncontrado;

  const { refetch } = query;
  const reintentar = useCallback(() => {
    refetch();
  }, [refetch]);

  const titulo = `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)}`;
  const articulo = femenino ? 'la' : 'el';

  const estados = {
    onLoading: { show: cargando, description: `Cargando ${nombre}...` },
    onNotFound: { show: noEncontrado, recurso: titulo, femenino, listaHref, listaLabel },
    onError: {
      show: error,
      title: `No se pudo cargar ${articulo} ${nombre}`,
      description: `No pudimos cargar ${articulo} ${nombre}. Probá de nuevo en unos minutos.`,
      onClick: reintentar,
    },
    onEmptyData: {
      show: !cargando && !fallo && !data,
      title: `${titulo} no ${femenino ? 'encontrada' : 'encontrado'}`,
      description: `No encontramos información para ${femenino ? 'esta' : 'este'} ${nombre}.`,
    },
  };

  return {
    data,
    cargando,
    releyendo: query.isFetching,
    noEncontrado,
    error,
    refetch: reintentar,
    estados,
  };
};
