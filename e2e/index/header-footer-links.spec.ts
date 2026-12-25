// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and shared navigation', () => {
  test('Home link and footer links', async ({ page }) => {
    let homeLink: import('@playwright/test').Locator;
    let elementalLink: import('@playwright/test').Locator;
    let sauceLink: import('@playwright/test').Locator;

    await test.step("Navigate to '/'.", async () => {
      await page.goto('/');
      homeLink = page.getByRole('link', { name: 'The Internet: home', exact: true });

      // expect: The home link has href '/' and aria-label 'The Internet: home'.
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: The footer with role 'contentinfo' is visible and contains links 'Elemental Selenium' and 'Sauce Labs'.
      const footer = page.getByRole('contentinfo');
      await expect(footer).toBeVisible();
      elementalLink = footer.getByRole('link', { name: 'Elemental Selenium', exact: true });
      sauceLink = footer.getByRole('link', { name: 'Sauce Labs', exact: true });
      await expect(elementalLink).toBeVisible();
      await expect(sauceLink).toBeVisible();
    });

    await test.step('Inspect the footer link attributes.', async () => {
      // expect: The 'Elemental Selenium' link has href 'https://elementalselenium.com/' and target '_blank'.
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(elementalLink).toHaveAttribute('target', '_blank');

      // expect: The 'Sauce Labs' link has href 'https://saucelabs.com/' and target '_blank'.
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
      await expect(sauceLink).toHaveAttribute('target', '_blank');
    });

    await test.step("Click the home link (aria-label 'The Internet: home').", async () => {
      await homeLink.click();

      // expect: The browser stays at the site root https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: The H1 'Welcome to the-internet' and the example list are still visible.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
      await expect(page.locator('#content ul li:visible')).toHaveCount(76);
    });
  });
});
