// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test('Supplying valid credentials after an unauthenticated attempt unlocks the page', async ({
    openPage,
  }) => {
    let context: import('@playwright/test').BrowserContext;
    let page: import('@playwright/test').Page;

    await test.step('In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/digest_auth and ca...', async () => {
      ({ context, page } = await openPage());
      const unauthenticatedResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(unauthenticatedResponse).not.toBeNull();
      expect(unauthenticatedResponse!.status()).toBe(401);

      // expect: Heading 'Digest Auth' is not present and the page body is empty.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
      await expect(page.locator('body')).toBeEmpty();
    });

    await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp...", async () => {
      await context.setHTTPCredentials(httpAuth);
      const authenticatedResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(authenticatedResponse).not.toBeNull();
      expect(authenticatedResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
