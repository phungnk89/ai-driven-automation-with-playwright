// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Success page content and links', async ({ page }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Heading level 3 'Digest Auth' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    });

    await test.step('Inspect the header and main content area (#content).', async () => {
      // expect: Link 'Skip to content' is present with href '#content'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeAttached();
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: Link 'The Internet: home' is visible with href '/'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');

      // expect: Heading 'Digest Auth' is the only heading inside #content, and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'
      const content = page.locator('#content');
      await expect(content.getByRole('heading')).toHaveCount(1);
      await expect(content.getByRole('heading', { name: 'Digest Auth' })).toBeVisible();
      await expect(content.getByRole('paragraph')).toHaveCount(1);
      await expect(content.getByRole('paragraph')).toHaveText(CONGRATULATIONS);
    });

    await test.step('Inspect the footer (#page-footer).', async () => {
      // expect: Link 'Elemental Selenium' is visible with href 'https://elementalselenium.com/'.
      const footer = page.locator('#page-footer');
      const elementalSeleniumLink = footer.getByRole('link', { name: 'Elemental Selenium' });
      await expect(elementalSeleniumLink).toBeVisible();
      await expect(elementalSeleniumLink).toHaveAttribute('href', 'https://elementalselenium.com/');

      // expect: Link 'Sauce Labs' is visible with href 'https://saucelabs.com/'.
      const sauceLabsLink = footer.getByRole('link', { name: 'Sauce Labs' });
      await expect(sauceLabsLink).toBeVisible();
      await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');
    });
  });
});
