// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test('Authentication does not leak to a new browser context', async ({ openPage }) => {
    let contextB: import('@playwright/test').BrowserContext;
    let pageB: import('@playwright/test').Page;

    await test.step('In a fresh browser context A with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com...', async () => {
      const { page: pageA } = await openPage({ httpCredentials: httpAuth });
      const responseA = await pageA.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(responseA).not.toBeNull();
      expect(responseA!.status()).toBe(200);

      // expect: Heading 'Digest Auth' is visible.
      await expect(pageA.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    });

    await test.step('Create a new fresh browser context B with no httpCredentials and navigate to https://the-internet.herokuapp.com/diges...', async () => {
      ({ context: contextB, page: pageB } = await openPage());
      const responseB = await pageB.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(responseB).not.toBeNull();
      expect(responseB!.status()).toBe(401);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth; the page title is empty and the page body is empty.
      await expect(pageB).toHaveURL('/digest_auth');
      await expect(pageB).toHaveTitle('');
      await expect(pageB.locator('body')).toBeEmpty();

      // expect: Heading 'Digest Auth' and the congratulations text are not present.
      await expect(pageB.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
      await expect(pageB.getByText(CONGRATULATIONS)).toHaveCount(0);
    });

    await test.step("In context B, call context.setHTTPCredentials({ username: 'admin', password: 'admin' }) and navigate to https://the-i...", async () => {
      await contextB.setHTTPCredentials(httpAuth);
      const authenticatedResponseB = await pageB.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(authenticatedResponseB).not.toBeNull();
      expect(authenticatedResponseB!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(pageB.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(pageB.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
