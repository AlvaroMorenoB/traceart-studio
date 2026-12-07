/**
 * Métricas anónimas con Umami (https://umami.is): sin cookies y sin datos personales,
 * así que no hace falta banner de consentimiento.
 *
 * El "website ID" no es secreto (va en el HTML de la web). Se puede poner aquí o en la
 * variable de entorno VITE_UMAMI_WEBSITE_ID, que tiene prioridad. Sin ID no se carga nada.
 */
const UMAMI_WEBSITE_ID = '3f9e2e7a-59a1-4ca2-9378-9a11433bba51';
const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js';

const websiteId = (import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined) || UMAMI_WEBSITE_ID;

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void };
  }
}

const isLocalHost = () => /^(localhost|127\.0\.0\.1|\[::1\])$|\.local(host)?$/.test(location.hostname);

/** Carga el script de Umami solo en la web publicada (no en desarrollo ni en local). */
export function initAnalytics() {
  if (!websiteId || !import.meta.env.PROD || isLocalHost()) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = UMAMI_SCRIPT;
  s.dataset.websiteId = websiteId;
  document.head.appendChild(s);
}

/** Registra un evento propio (descarga, carrera elegida…). Nunca rompe la web si Umami no está. */
export function track(name: string, data?: EventData) {
  try {
    window.umami?.track(name, data);
  } catch {
    // Un bloqueador de anuncios o un fallo de red no debe afectar al usuario.
  }
}
