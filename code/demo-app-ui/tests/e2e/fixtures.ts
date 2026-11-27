import { test as base, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { AdminClaimsPage } from './pages/admin-claims.page';
import { ClaimsListPage } from './pages/claims-list.page';
import { NewClaimPage } from './pages/new-claim.page';
import { authStatePath, type Role } from './support/auth-state';
import { buildClaim } from './support/claim-data';
import { env } from './support/env';

interface AppFixtures {
  /** Separate browser sessions, so one test can act as two users at once. */
  claimantContext: BrowserContext;
  adminContext: BrowserContext;
  claimantPage: Page;
  adminPage: Page;
  /** Page objects bound to the logged-in pages above. */
  claimsList: ClaimsListPage;
  newClaim: NewClaimPage;
  adminClaims: AdminClaimsPage;
  /** A freshly submitted claim (status Submitted) owned by the claimant. */
  submittedClaimId: string;
}

export const test = base.extend<AppFixtures>({
  claimantContext: async ({ browser }, use) => {
    const context = await newLoggedInContext(browser, 'claimant');
    await use(context);
    await context.close();
  },
  adminContext: async ({ browser }, use) => {
    const context = await newLoggedInContext(browser, 'admin');
    await use(context);
    await context.close();
  },

  claimantPage: async ({ claimantContext }, use) => {
    await use(await claimantContext.newPage());
  },
  adminPage: async ({ adminContext }, use) => {
    await use(await adminContext.newPage());
  },

  claimsList: async ({ claimantPage }, use) => {
    await use(new ClaimsListPage(claimantPage));
  },
  newClaim: async ({ claimantPage }, use) => {
    await use(new NewClaimPage(claimantPage));
  },
  adminClaims: async ({ adminPage }, use) => {
    await use(new AdminClaimsPage(adminPage));
  },

  submittedClaimId: async ({ newClaim }, use) => {
    await use(await newClaim.submit(buildClaim()));
  },
});

export { expect } from '@playwright/test';

function newLoggedInContext(browser: Browser, role: Role): Promise<BrowserContext> {
  return browser.newContext({ storageState: authStatePath(role), baseURL: env.uiUrl });
}
