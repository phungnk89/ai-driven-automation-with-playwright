// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Valid Basic credentials open the success page', async ({ page }) => {
    await test.step('Navigate to /basic_auth with valid credentials and capture the response', async () => {
      const response = await page.goto('/basic_auth');
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);
      expect(response!.headers()['content-type']).toBe('text/html;charset=utf-8');
    });

    await test.step('Verify URL, title, heading, congratulations paragraph, and footer', async () => {
      await expect(page).toHaveURL('/basic_auth');
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();

      const paragraph = page.locator('#content').getByRole('paragraph');
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toHaveText(CONGRATULATIONS);

      const footer = page.locator('#page-footer');
      await expect(footer).toBeVisible();
      await expect(footer).toContainText('Powered by Elemental Selenium and Sauce Labs');
    });
  });
});
