import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';

import { categoriaApi, localidadApi, marcaApi, modeloApi, provinciaApi, sucursalApi } from '@api';
import { REINTENTAR_MAS_TARDE } from '@copy/common';

/**
 * Catálogos que usan los formularios y filtros. Cambian poco, así que se cachean
 * unos minutos; quien los modifica los invalida con `catalogoKeys`.
 */
const STALE_TIME = 5 * 60_000;
const SIN_OPCIONES = [];

export const catalogoKeys = {
  provincias: ['catalogo', 'provincias'],
  localidades: ['catalogo', 'localidades'],
  marcas: ['catalogo', 'marcas'],
  modelos: ['catalogo', 'modelos'],
  categorias: ['catalogo', 'categorias'],
  // Bajo `operating-context`: el onboarding invalida ese prefijo al crear la empresa.
  sucursales: ['operating-context', 'sucursales'],
  sucursalesParaEntrega: ['sucursales-para-entrega'],
};

/** Tras crear, editar o borrar una sucursal: todo lo cacheado que las lista. */
export const invalidarSucursales = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: catalogoKeys.sucursales });
  queryClient.invalidateQueries({ queryKey: catalogoKeys.sucursalesParaEntrega });
};

/** `[{ id, nombre }]` -> opciones de un `Select` de Mantine. */
export const aOpciones = (data) => data.map(({ id, nombre }) => ({ value: String(id), label: nombre }));

const consulta = (queryKey, fetcher, staleTime = STALE_TIME) => ({
  queryKey,
  queryFn: async () => (await fetcher()) ?? [],
  staleTime,
  // Sin conexión tiene que fallar (y avisar), no quedar en pausa.
  networkMode: 'always',
});

/** `GET /api/sucursal/all` (SUPERUSER): una sola clave para todos los que la piden. */
export const sucursalesQueryOptions = consulta(catalogoKeys.sucursales, () => sucursalApi.getAll());

const useOpciones = (options) => {
  const { data, error, isLoading } = useQuery({ ...options, select: aOpciones });
  return { opciones: data ?? SIN_OPCIONES, error, isLoading };
};

export const useProvincias = () =>
  useOpciones(consulta(catalogoKeys.provincias, () => provinciaApi.getAll()));

export const useLocalidades = (provinciaId) =>
  useOpciones({
    ...consulta([...catalogoKeys.localidades, String(provinciaId ?? '')], () =>
      localidadApi.getByProvincia(provinciaId),
    ),
    enabled: Boolean(provinciaId),
  });

export const useMarcas = () => useOpciones(consulta(catalogoKeys.marcas, () => marcaApi.getAll()));

/** Sin `staleTime`: los modelos se dan de alta desde la app y se vuelven a pedir siempre. */
export const useModelos = (marcaId) =>
  useOpciones({
    ...consulta([...catalogoKeys.modelos, String(marcaId ?? '')], () => modeloApi.getAll({ marcaId }), 0),
    enabled: Boolean(marcaId),
  });

export const useCategorias = () =>
  useOpciones(consulta(catalogoKeys.categorias, () => categoriaApi.getAll()));

export const useSucursales = ({ enabled = true } = {}) =>
  useOpciones({ ...sucursalesQueryOptions, enabled });

/** Aviso (toast) cuando falla una carga; no se repite mientras el mismo aviso siga visible. */
export const useAvisoDeError = (error, title, { icon } = {}) => {
  useEffect(() => {
    if (!error) return;
    console.error(`${title}:`, error);
    notifications.show({ id: title, title, message: REINTENTAR_MAS_TARDE, color: 'red', icon });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
};
