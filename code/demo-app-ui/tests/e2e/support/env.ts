/**
 * Central place for everything that differs between environments.
 * Override with environment variables; the defaults match the demo stack
 * started by ./start-infra.sh and ./start-app.sh.
 *
 * The default credentials are the published demo users from the project README
 * (demo data only, not real secrets).
 */
export interface Credentials {
  readonly email: string;
  readonly password: string;
}

export const env = {
  uiUrl: process.env.UI_URL ?? 'http://localhost:3001',
  bffUrl: process.env.BFF_URL ?? 'http://localhost:8090',
  admin: {
    email: process.env.E2E_ADMIN_EMAIL ?? 'admin@demo.com',
    password: process.env.E2E_ADMIN_PASSWORD ?? 'Admin123!',
  } satisfies Credentials,
  claimant: {
    email: process.env.E2E_CLAIMANT_EMAIL ?? 'claimant@demo.com',
    password: process.env.E2E_CLAIMANT_PASSWORD ?? 'Claimant123!',
  } satisfies Credentials,
} as const;

/** How long a real-time (WebSocket) update may take to reach another browser. */
export const REALTIME_TIMEOUT_MS = 15_000;
