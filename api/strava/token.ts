/**
 * Intercambio de tokens de Strava (OAuth).
 *
 * Strava exige la clave secreta de la app para cambiar el código de autorización por
 * un token, y esa clave no puede ir en el navegador. Esta función hace solo eso y
 * devuelve el token al navegador; no guarda nada.
 *
 * - En producción es una función serverless (formato de Vercel: /api/strava/token).
 * - En desarrollo la sirve Vite (ver vite.config.ts).
 *
 * Variables de entorno: STRAVA_CLIENT_ID (o VITE_STRAVA_CLIENT_ID) y STRAVA_CLIENT_SECRET.
 */
export interface StravaEnv {
  clientId?: string;
  clientSecret?: string;
}

export interface StravaTokenResponse {
  access_token: string;
  expires_at: number;
  athlete: { firstname: string } | null;
}

const TOKEN_URL = 'https://www.strava.com/oauth/token';

export async function exchangeStravaToken(body: unknown, env: StravaEnv): Promise<{ status: number; json: unknown }> {
  if (!env.clientId || !env.clientSecret) return { status: 500, json: { error: 'Strava no está configurado en el servidor.' } };
  const code = (body as { code?: unknown } | null)?.code;
  if (typeof code !== 'string' || !/^[A-Za-z0-9]{10,100}$/.test(code)) return { status: 400, json: { error: 'Código no válido.' } };

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env.clientId, client_secret: env.clientSecret, code, grant_type: 'authorization_code' }),
  });
  if (!res.ok) return { status: 502, json: { error: 'Strava ha rechazado la conexión. Inténtalo de nuevo.' } };
  const data = (await res.json()) as { access_token: string; expires_at: number; athlete?: { firstname?: string } };
  // Solo lo necesario: el refresh token no sale del servidor (ni se guarda).
  const out: StravaTokenResponse = {
    access_token: data.access_token,
    expires_at: data.expires_at,
    athlete: data.athlete?.firstname ? { firstname: data.athlete.firstname } : null,
  };
  return { status: 200, json: out };
}

const env = (): StravaEnv => ({
  clientId: process.env.STRAVA_CLIENT_ID || process.env.VITE_STRAVA_CLIENT_ID,
  clientSecret: process.env.STRAVA_CLIENT_SECRET,
});

/** Función serverless (Vercel y compatibles con la API estándar Request/Response). */
export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null);
  const { status, json } = await exchangeStravaToken(body, env());
  return Response.json(json, { status, headers: { 'Cache-Control': 'no-store' } });
}
