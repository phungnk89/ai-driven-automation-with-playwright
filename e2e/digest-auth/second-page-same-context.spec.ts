// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Second page in the same authenticated context is authenticated', async ({
    page: firstPage,
    context,
  }) => {
    let secondPage: import('@playwright/test').Page;

    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), open a first page and navigate to https://the-in...', async () => {
      const firstResponse = await firstPage.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(firstResponse).not.toBeNull();
      expect(firstResponse!.status()).toBe(200);

      // expect: Heading 'Digest Auth' is visible.
      await expect(firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    });

    await test.step('Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/digest_auth.', async () => {
      secondPage = await context.newPage();
      const secondResponse = await secondPage.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(secondResponse).not.toBeNull();
      expect(secondResponse!.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
      await expect(secondPage).toHaveURL('/digest_auth');
      await expect(secondPage).toHaveTitle('The Internet');

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(
        secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
      ).toBeVisible();
      await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Reload the second page and capture the reload response.', async () => {
      const reloadResponse = await secondPage.reload();

      // expect: The reload response status is 200.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text remain visible.
      await expect(
        secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
      ).toBeVisible();
      await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
