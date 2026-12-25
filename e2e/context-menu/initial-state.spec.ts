// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Initial State', () => {
  test('Initial page state and instruction paragraphs', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/context_menu.', async () => {
      await page.goto('/context_menu');

      // expect: The page URL is https://the-internet.herokuapp.com/context_menu and the page title is 'The Internet'.
      await expect(page).toHaveURL('/context_menu');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Context Menu' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();

      // expect: The first paragraph has the exact text 'Context menu items are custom additions that appear in the right-click menu.'.
      const paragraphs = page.locator('.example > p');
      await expect(paragraphs.nth(0)).toHaveText(
        'Context menu items are custom additions that appear in the right-click menu.',
      );

      // expect: The second paragraph has the exact text "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.".
      await expect(paragraphs.nth(1)).toHaveText(
        "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.",
      );

      // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
      await expect(page.locator('#page-footer')).toContainText(
        'Powered by Elemental Selenium and Sauce Labs',
      );
    });

    await test.step('Inspect the header and footer links.', async () => {
      // expect: Link 'Skip to content' has href '#content'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toBeVisible();
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
      const elementalLink = page.getByRole('link', { name: 'Elemental Selenium' });
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(elementalLink).toHaveAttribute('target', '_blank');

      // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.
      const sauceLink = page.getByRole('link', { name: 'Sauce Labs' });
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
      await expect(sauceLink).toHaveAttribute('target', '_blank');
    });
  });
});
