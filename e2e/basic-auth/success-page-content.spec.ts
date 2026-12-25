// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Authenticated Access and Page Content', () => {
  test.use({ httpCredentials: httpAuth });

  test('Success page content and links', async ({ page }) => {
    await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
      const response = await page.goto('/basic_auth');

      // expect: The navigation response status is 200 and heading level 3 'Basic Auth' is visible.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
    });

    await test.step('Inspect the header links and the #content region.', async () => {
      // expect: Link 'Skip to content' is present with href '#content'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeAttached();
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Heading 'Basic Auth' is the only heading inside #content and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'.
      const content = page.locator('#content');
      await expect(content.getByRole('heading')).toHaveCount(1);
      await expect(content.getByRole('heading', { name: 'Basic Auth' })).toBeVisible();
      await expect(content.getByRole('paragraph')).toHaveCount(1);
      await expect(content.getByRole('paragraph')).toHaveText(CONGRATULATIONS);
    });

    await test.step('Inspect the footer (#page-footer).', async () => {
      const footer = page.locator('#page-footer');

      // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and opens in a new tab (target='_blank').
      const elementalSeleniumLink = footer.getByRole('link', { name: 'Elemental Selenium' });
      await expect(elementalSeleniumLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(elementalSeleniumLink).toHaveAttribute('target', '_blank');

      // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and opens in a new tab (target='_blank').
      const sauceLabsLink = footer.getByRole('link', { name: 'Sauce Labs' });
      await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');
      await expect(sauceLabsLink).toHaveAttribute('target', '_blank');

      // expect: The footer text contains 'Powered by Elemental Selenium and Sauce Labs'.
      await expect(footer).toContainText('Powered by Elemental Selenium and Sauce Labs');
    });
  });
});
