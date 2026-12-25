// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

test.describe('Authentication', () => {
  test.use({ httpCredentials: httpAuth });

  test('Correct credentials admin/admin open the file list', async ({ page }) => {
    // 1. Create a browser context with httpCredentials { username: 'admin', password: 'admin' } and navigate to /download_secure.
    {
      const response = await page.goto('/download_secure');

      // expect: The response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Secure File Downloader' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
      ).toBeVisible();

      // expect: At least one file link is visible inside #content (30 links were listed at exploration time).
      const fileLinks = page.locator('#content a');
      expect(await fileLinks.count()).toBeGreaterThan(0);
      await expect(fileLinks.first()).toBeVisible();

      // expect: Header/home and footer links are present ('The Internet: home' -> '/', footer 'Elemental Selenium' and 'Sauce Labs').
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    }
  });
});
