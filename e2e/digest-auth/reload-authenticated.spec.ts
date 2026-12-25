// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Reload keeps authenticated access', async ({ page }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Heading 'Digest Auth' and the congratulations text are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });

    await test.step('Reload the page and capture the reload response.', async () => {
      const reloadResponse = await page.reload();

      // expect: The reload response status is 200.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);

      // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: The page title is 'The Internet'; heading 'Digest Auth' and the congratulations text remain visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
    });
  });
});
