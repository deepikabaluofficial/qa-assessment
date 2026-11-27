import { env } from '../support/env';
import { expect, test } from '../fixtures';

const ADMIN_CLAIMS_API = `${env.bffUrl}/api/admin/claims`;

/**
 * Role-based access. The UI guard is only a convenience (the middleware checks
 * that a cookie exists); the real control is the BFF refusing the API call.
 * Both are tested, because a hidden menu is not security.
 */
test.describe('Access control', () => {

  test('a claimant opening /admin/claims is turned back to their own claims', async ({
    claimantPage,
  }) => {
    await claimantPage.goto('/admin/claims');

    await expect(claimantPage).toHaveURL((url) => url.pathname === '/claims');
    await expect(claimantPage.getByText('Access denied')).toBeVisible();
  });

  test('the BFF answers 403 when a claimant calls the admin claims API', async ({
    claimantContext,
  }) => {
    const response = await claimantContext.request.get(ADMIN_CLAIMS_API);

    expect(response.status()).toBe(403);
  });

  test('the BFF does not serve the admin claims API without a login', async ({ request }) => {
    const response = await request.get(ADMIN_CLAIMS_API);

    // Either 401 (not authenticated) or 403 (not allowed) is a correct refusal.
    expect([401, 403]).toContain(response.status());
  });
});
