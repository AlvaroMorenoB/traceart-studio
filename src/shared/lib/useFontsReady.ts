import { useEffect, useState } from 'react';

/**
 * Devuelve un contador que cambia cada vez que terminan de cargar fuentes web.
 * Úsalo como dependencia para volver a medir textos con la fuente real.
 * `preload` son descriptores CSS (p. ej. '700 10px "Oswald"') a cargar de inmediato.
 */
export function useFontsReady(preload: string[] = []) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!('fonts' in document)) return;
    let alive = true;
    const bump = () => alive && setVersion((v) => v + 1);
    Promise.all(preload.map((f) => document.fonts.load(f).catch(() => null))).then(bump);
    document.fonts.ready.then(bump);
    document.fonts.addEventListener('loadingdone', bump);
    return () => {
      alive = false;
      document.fonts.removeEventListener('loadingdone', bump);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return version;
}
