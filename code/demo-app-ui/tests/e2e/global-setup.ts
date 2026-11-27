import { chromium, type Browser, type FullConfig } from '@playwright/test';
import { authStatePath, type Role } from './support/auth-state';
import { env, type Credentials } from './support/env';

/** Where each role lands after a successful login. */
const LANDING_PATH: Record<Role, string> = {
  admin: '/admin/dashboard',
  claimant: '/claims',
};

const CREDENTIALS: Record<Role, Credentials> = {
  admin: env.admin,
  claimant: env.claimant,
};

const HEALTH_CHECK_TIMEOUT_MS = 5_000;

/** Fails fast, with a useful message, when the stack is not running. */
async function assertStackIsUp(uiUrl: string): Promise<void> {
  const checks = [
    { name: 'BFF service', url: `${env.bffUrl}/actuator/health` },
    { name: 'UI', url: `${uiUrl}/login` },
  ];

  for (const { name, url } of checks) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT_MS) });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      throw new Error(
        `${name} is not reachable at ${url} (${String(error)}). ` +
          'Start the stack first: ./start-infra.sh then ./start-app.sh',
      );
    }
  }
}

/** Logs in through the real login page and saves cookies + local storage. */
async function saveLoginState(browser: Browser, uiUrl: string, role: Role): Promise<void> {
  const context = await browser.newContext({ baseURL: uiUrl });
  try {
    const page = await context.newPage();
    const { email, password } = CREDENTIALS[role];

    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Log In' }).click();
    await page.waitForURL(`**${LANDING_PATH[role]}`);

    await context.storageState({ path: authStatePath(role) });
  } finally {
    await context.close();
  }
}

export default async function globalSetup(config: FullConfig): Promise<void> {
  const uiUrl = config.projects[0]?.use.baseURL ?? env.uiUrl;
  await assertStackIsUp(uiUrl);

  const browser = await chromium.launch();
  try {
    for (const role of Object.keys(CREDENTIALS) as Role[]) {
      await saveLoginState(browser, uiUrl, role);
    }
  } finally {
    await browser.close();
  }
}
