import axios from "axios";

import { MAPBOX_TOKEN } from "@constants/map";

/**
 * Ruta real entre 2+ puntos vía Mapbox Directions API, compartida por el mapa
 * en vivo (`features/mapa/hooks/useGetRoute.js`) y por `CrearViaje`
 * (`SHG-FE-048`).
 *
 * El perfil es deliberadamente distinto en cada uso: `driving-traffic` para un
 * viaje EN CURSO y `driving` (sin tráfico, el default) para el trayecto
 * sugerido de un viaje que todavía no arrancó.
 *
 * @param {Array<[number, number]>} waypoints Coordenadas `[lng, lat]`, en el
 *   orden en que se van a recorrer (mínimo 2 — Mapbox devuelve 422 con menos).
 * @param {{ profile?: 'driving'|'driving-traffic' }} [opciones]
 * @returns {Promise<{
 *   geometry: Object,
 *   totalDistance: number,
 *   totalDuration: number,
 *   legDistances: number[],
 *   legDurations: number[],
 *   waypoints: Array<[number, number]>,
 * }>} `waypoints` son los puntos pedidos, ya ajustados a la calle por Mapbox.
 */
export const fetchMapboxDirections = async (waypoints, { profile = "driving" } = {}) => {
  const coords = waypoints.map(([lng, lat]) => `${lng},${lat}`).join(";");

  const { data } = await axios.get(
    `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coords}`,
    {
      params: {
        access_token: MAPBOX_TOKEN,
        geometries: "geojson",
        overview: "full",
        steps: false,
      },
    },
  );

  const [route] = data.routes ?? [];
  if (!route) {
    throw new Error("No pudimos calcular una ruta para esas paradas.");
  }

  return {
    geometry: route.geometry,
    totalDistance: route.distance,
    totalDuration: route.duration,
    legDistances: route.legs.map((leg) => leg.distance),
    legDurations: route.legs.map((leg) => leg.duration),
    waypoints: data.waypoints?.map((wp) => wp.location) ?? [],
  };
};
