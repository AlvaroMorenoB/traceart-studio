import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { exchangeStravaToken } from './api/strava/token.ts';

/** En desarrollo, sirve /api/strava/token igual que la función serverless de producción. */
function stravaDevApi(env: Record<string, string>): Plugin {
  return {
    name: 'karta-strava-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/strava/token', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', async () => {
          let body: unknown = null;
          try {
            body = JSON.parse(raw);
          } catch {
            // cuerpo no válido: lo rechaza exchangeStravaToken
          }
          const { status, json } = await exchangeStravaToken(body, {
            clientId: env.STRAVA_CLIENT_ID || env.VITE_STRAVA_CLIENT_ID,
            clientSecret: env.STRAVA_CLIENT_SECRET,
          }).catch(() => ({ status: 502, json: { error: 'No se ha podido contactar con Strava.' } }));
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(json));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // '' = todas las variables de .env*, también las que no empiezan por VITE_ (solo se usan aquí, en el servidor).
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), stravaDevApi(env)],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  };
});
