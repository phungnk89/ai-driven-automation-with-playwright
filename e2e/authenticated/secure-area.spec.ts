// Runs in the `chromium-authenticated` project: storageState is restored from
// e2e/auth.setup.ts, so no login code is needed here.

import { test, expect } from '../../fixtures/baseTest';

test.describe('Secure area (authenticated)', () => {
  test('@smoke @regression Authenticated session lands on the Secure Area', async ({
    securePage,
  }) => {
    await securePage.goto();

    await expect(securePage.page).toHaveURL('/secure');
    await expect(securePage.heading).toBeVisible();
    await expect(securePage.usernameLabel).toHaveText('tomsmith');
    await expect(securePage.logoutLink).toBeVisible();
  });

  test('@regression Session survives a reload', async ({ securePage }) => {
    await securePage.goto();
    await securePage.page.reload();

    await expect(securePage.page).toHaveURL('/secure');
    await expect(securePage.usernameLabel).toHaveText('tomsmith');
  });
});
