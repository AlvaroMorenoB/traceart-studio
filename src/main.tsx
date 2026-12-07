import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import '@/shared/fonts/load';
import { initAnalytics } from '@/shared/lib/analytics';
import { restoreOnStartup, startAutosave } from '@/features/editor/persistence';
import { startHistory } from '@/features/editor/history';
import { handleStravaCallback } from '@/features/strava/strava';
import '@/styles/index.css';

initAnalytics();

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// Antes de pintar: recupera el diseño guardado o el del enlace compartido, y la vuelta de Strava.
restoreOnStartup()
  .catch(() => {})
  .then(() => handleStravaCallback().catch(() => {}))
  .finally(() => {
    startAutosave();
    startHistory();
    render();
  });
