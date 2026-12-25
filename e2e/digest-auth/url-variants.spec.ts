// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Query string and trailing slash variants render the same protected page', async ({
    page,
  }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const queryResponse = await page.goto('/digest_auth?foo=bar');

      // expect: The navigation response status is 200.
      expect(queryResponse).not.toBeNull();
      expect(queryResponse!.status()).toBe(200);

      // expect: The page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/digest_auth/ (trailing slash) and capture the navigation response.', async () => {
      const trailingSlashResponse = await page.goto('/digest_auth/');

      // expect: The navigation response status is 200.
      expect(trailingSlashResponse).not.toBeNull();
      expect(trailingSlashResponse!.status()).toBe(200);

      // expect: The page URL ends with '/digest_auth/'.
      await expect(page).toHaveURL(/\/digest_auth\/$/);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.', async () => {
      const baseResponse = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(baseResponse).not.toBeNull();
      expect(baseResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
