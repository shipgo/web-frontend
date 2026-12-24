import { useRef, useState } from "react";
import { useDebouncedCallback } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { useAddressAutofillCore } from "@mapbox/search-js-react";

import { REINTENTAR_MAS_TARDE } from "@copy/common";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_API_KEY;

// FE-19: si Mapbox falla o no devuelve nada, el usuario tiene que saberlo y
// seguir pudiendo cargar la dirección a mano (el formulario no se bloquea).
// Id fijo: Mantine ignora un `show` con un id ya visible, así que los fallos
// repetidos no se apilan.
const avisarFalloBusqueda = () =>
  notifications.show({
    id: "autofill-busqueda-error",
    title: "No se pudo buscar la dirección",
    message: `${REINTENTAR_MAS_TARDE} También podés cargar la dirección a mano.`,
    color: "red",
  });

const avisarFalloUbicacion = () =>
  notifications.show({
    id: "autofill-ubicacion-error",
    title: "No se pudo ubicar la dirección",
    message: "Cargá la dirección a mano o elegí otra sugerencia.",
    color: "red",
  });

/**
 * @typedef {{ value: string; label: string }} AutofillOption
 * @typedef {{
 *   address: string;
 *   addressLine1?: string;
 *   provincia?: string;
 *   localidad?: string;
 *   coordenadas: { lat: number; lng: number };
 * }} AutofillSelection
 */

/**
 * @param {{ onSelect: (result: AutofillSelection) => void }} options
 */
export const useAddressAutofill = ({ onSelect }) => {
  const autofill = useAddressAutofillCore({ accessToken: MAPBOX_TOKEN });
  const sessionToken = useRef(crypto.randomUUID());
  /** @type {{ current: import('@mapbox/search-js-core').AddressAutofillSuggestion[] }} */
  const suggestionsRef = useRef([]);
  const [autocompleteData, setAutocompleteData] = useState(
    /** @type {AutofillOption[]} */ ([]),
  );
  const [loadingInput, setLoadingInput] = useState(false);
  const [loadingMap, setLoadingMap] = useState(false);
  const [selectedId, setSelectedId] = useState(
    /** @type {string | null} */ (null),
  );

  const fetchSuggestions = useDebouncedCallback(async (value) => {
    if (value.length < 3) {
      suggestionsRef.current = [];
      setAutocompleteData([]);
      setLoadingInput(false);
      return;
    }

    setLoadingInput(true);
    try {
      const result = await autofill.suggest(value, {
        sessionToken: sessionToken.current,
        language: "es",
        country: "AR",
      });

      const valid = result.suggestions.filter(
        (s) => s.mapbox_id && s.full_address,
      );
      suggestionsRef.current = valid;
      setAutocompleteData(
        valid.map((s) => ({
          value: /** @type {string} */ (s.mapbox_id),
          label: /** @type {string} */ (s.full_address),
        })),
      );
    } catch (error) {
      console.error("Error buscando sugerencias de dirección:", error);
      suggestionsRef.current = [];
      setAutocompleteData([]);
      avisarFalloBusqueda();
    } finally {
      setLoadingInput(false);
    }
  }, 1000);

  const handleChange = (/** @type {string} */ value) => {
    setSelectedId(null);
    if (value.length >= 3) setLoadingInput(true);
    fetchSuggestions(value);
  };

  const handleSelect = async (/** @type {string} */ mapboxId) => {
    const suggestion = suggestionsRef.current.find(
      (s) => s.mapbox_id === mapboxId,
    );
    if (!suggestion) return;

    setLoadingMap(true);
    try {
      const { features } = await autofill.retrieve(suggestion, {
        sessionToken: sessionToken.current,
      });
      const feature = features?.[0];
      if (!feature) throw new Error("retrieve sin resultados");
      const [lng, lat] = feature.geometry.coordinates;

      sessionToken.current = crypto.randomUUID();
      setSelectedId(mapboxId);
      setAutocompleteData([]);

      onSelect({
        address: /** @type {string} */ (suggestion.full_address),
        addressLine1: suggestion.address_line1,
        provincia: suggestion.address_level1,
        localidad: suggestion.address_level2,
        coordenadas: { lat, lng },
      });
    } catch (error) {
      console.error("Error ubicando la dirección seleccionada:", error);
      avisarFalloUbicacion();
    } finally {
      setLoadingMap(false);
    }
  };

  return {
    autocompleteData,
    handleChange,
    handleSelect,
    loadingInput,
    loadingMap,
    selectedId,
  };
};
