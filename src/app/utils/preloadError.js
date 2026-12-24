const KEY = 'shipgo.chunkReloadAt';
const MIN_INTERVAL_MS = 60_000;

/**
 * Tras un deploy, una pestaña abierta pide chunks con el nombre viejo, recibe
 * `index.html` y el `lazy()` falla (pantalla en blanco). Vite lo avisa con
 * `vite:preloadError`: se recarga para tomar la versión nueva.
 *
 * Como máximo una recarga por minuto y por pestaña: si el chunk sigue fallando,
 * el error sigue su curso en vez de recargar en bucle. Sin `sessionStorage` no
 * hay forma de evitar el bucle, así que no se recarga.
 *
 * @returns {() => void} quita el listener.
 */
export const reloadOnPreloadError = (reload = () => window.location.reload()) => {
  const onError = (event) => {
    try {
      const last = Number(window.sessionStorage.getItem(KEY));
      if (last && Date.now() - last < MIN_INTERVAL_MS) return;
      window.sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      return;
    }
    event.preventDefault();
    reload();
  };

  window.addEventListener('vite:preloadError', onError);
  return () => window.removeEventListener('vite:preloadError', onError);
};
