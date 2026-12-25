// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and deep nesting', () => {
  test('Initial page structure and headings', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/large.', async () => {
      await page.goto('/large');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Large & Deep DOM' is visible.
      await expect(page.getByRole('heading', { name: 'Large & Deep DOM', level: 3 })).toBeVisible();

      // expect: Heading level 4 'No Siblings', 'Siblings' and 'Table' are all visible in that order.
      const headings = page.locator('h4');
      await expect(headings).toHaveCount(3);
      await expect(headings).toHaveText(['No Siblings', 'Siblings', 'Table']);
      for (let i = 0; i < 3; i++) {
        await expect(headings.nth(i)).toBeVisible();
      }

      // expect: The explanatory paragraph mentioning '50 levels deep' is visible.
      const paragraph = page.locator('p', { hasText: '50 levels deep' });
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText('nested 50 levels deep');
    });

    await test.step('Inspect the footer and header links.', async () => {
      // expect: 'Skip to content' link targets '#content'.
      const skipLink = page.getByRole('link', { name: 'Skip to content' });
      await expect(skipLink).toHaveAttribute('href', '#content');

      // expect: Home link points to '/'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toHaveAttribute('href', '/');

      // expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are present.
      const elementalLink = page.getByRole('link', { name: 'Elemental Selenium' });
      const sauceLink = page.getByRole('link', { name: 'Sauce Labs' });
      await expect(elementalLink).toBeVisible();
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(sauceLink).toBeVisible();
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
    });

    await test.step("Count the three main sections' anchor elements.", async () => {
      // expect: `#no-siblings`, `#siblings` and `#large-table` each exist once.
      await expect(page.locator('#no-siblings')).toHaveCount(1);
      await expect(page.locator('#siblings')).toHaveCount(1);
      await expect(page.locator('#large-table')).toHaveCount(1);
    });
  });
});
