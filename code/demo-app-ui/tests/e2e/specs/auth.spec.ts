import { LoginPage } from '../pages/login.page';
import { env } from '../support/env';
import { expect, test } from '../fixtures';

// These tests use the plain `page` fixture: a browser with no saved login.
test.describe('Authentication', () => {
  test('sends an admin to the dashboard after logging in', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(env.admin);

    await expect(page).toHaveURL(/\/admin\/dashboard$/);
  });

  test('rejects a wrong password with a clear message', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login({ email: env.claimant.email, password: 'Wrong-password-1' });

    await expect(login.message('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('redirects a visitor who is not logged in from /claims to the login page', async ({
    page,
  }) => {
    await page.goto('/claims');

    await expect(page).toHaveURL(/\/login\?redirect=%2Fclaims/);
  });
});
