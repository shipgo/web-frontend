import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { reloadOnPreloadError } from './preloadError';

const fallar = () => {
  const event = new Event('vite:preloadError', { cancelable: true });
  window.dispatchEvent(event);
  return event;
};

describe('reloadOnPreloadError', () => {
  let reload;
  let quitar;

  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    reload = vi.fn();
    quitar = reloadOnPreloadError(reload);
  });

  afterEach(() => {
    quitar();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('recarga en el primer fallo y frena el error', () => {
    const event = fallar();

    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it('no vuelve a recargar ante un fallo inmediato y deja pasar el error', () => {
    fallar();
    const event = fallar();

    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(false);
  });

  it('pasado un minuto recarga de nuevo (otro deploy)', () => {
    fallar();
    vi.advanceTimersByTime(60_000);
    fallar();

    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('sin sessionStorage no recarga', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const event = fallar();

    expect(reload).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});
