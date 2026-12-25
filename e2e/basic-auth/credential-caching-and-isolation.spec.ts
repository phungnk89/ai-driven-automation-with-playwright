// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Context Isolation', () => {
  test('Successful credentials are cached per origin and isolated per context', async ({
    openPage,
  }) => {
    let context: import('@playwright/test').BrowserContext;
    let page: import('@playwright/test').Page;

    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
      ({ context, page } = await openPage({ httpCredentials: httpAuth }));
      const initialResponse = await page.goto('/basic_auth');

      // expect: The navigation response status is 200 and heading 'Basic Auth' is visible.
      expect(initialResponse).not.toBeNull();
      expect(initialResponse!.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
    });

    await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'wrong' }), navigate to https://the-internet.herokuapp...", async () => {
      await context.setHTTPCredentials({ username: 'admin', password: 'wrong' });
      const wrongResponse = await page.goto('/basic_auth');
      await context.setHTTPCredentials(null);
      const clearedResponse = await page.goto('/basic_auth');

      // expect: Both navigations still return status 200 with heading 'Basic Auth' and the congratulations text visible (Chromium has cached the successful Basic credentials for this origin in the context).
      expect(wrongResponse).not.toBeNull();
      expect(wrongResponse!.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      expect(clearedResponse).not.toBeNull();
      expect(clearedResponse!.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/basic_auth.', async () => {
      const secondPage = await context.newPage();
      const secondResponse = await secondPage.goto('/basic_auth');

      // expect: The navigation response status is 200.
      expect(secondResponse).not.toBeNull();
      expect(secondResponse!.status()).toBe(200);

      // expect: Heading 'Basic Auth' and the congratulations text are visible on the second page.
      await expect(secondPage.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('In a new fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and...', async () => {
      const { page: freshPage } = await openPage();
      const freshResponse = await freshPage.goto('/basic_auth');

      // expect: The navigation response status is 401 and the page body text is 'Not authorized'.
      expect(freshResponse).not.toBeNull();
      expect(freshResponse!.status()).toBe(401);
      await expect(freshPage.locator('body')).toHaveText('Not authorized');

      // expect: Heading 'Basic Auth' is not present (authentication does not leak to a new context).
      await expect(freshPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
    });
  });
});
