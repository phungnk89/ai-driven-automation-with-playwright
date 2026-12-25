// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const INTRO =
  "The hardest part in automated web testing is finding the best locators (e.g., ones that well named, unique, and unlikely to change). It's more often than not that the application you're testing was not built with this concept in mind. This example demonstrates that with unique IDs, a table with no helpful locators, and a canvas element.";

test.describe('Page Structure and Dynamically Generated Values', () => {
  test('Initial page structure and static content', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom.', async () => {
      await page.goto('/challenging_dom');

      // expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the page title is 'The Internet'.
      await expect(page).toHaveURL('/challenging_dom');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Challenging DOM' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Challenging DOM' })).toBeVisible();

      // expect: The intro paragraph contains the exact text '...'.
      await expect(page.locator('.example > p').first()).toHaveText(INTRO);

      // expect: A horizontal separator (hr) is visible between the intro paragraph and the interactive content.
      await expect(page.locator('.example > hr').first()).toBeVisible();
    });

    await test.step('Inspect the interactive regions.', async () => {
      // expect: Exactly three action links exist in `.large-2.columns`.
      await expect(page.locator('.large-2.columns a')).toHaveCount(3);

      // expect: A table with one header row and ten body rows exists in `.large-10.columns`.
      await expect(page.locator('.large-10.columns table')).toHaveCount(1);
      await expect(page.locator('table thead tr')).toHaveCount(1);
      await expect(page.locator('table tbody tr')).toHaveCount(10);

      // expect: The canvas#canvas element is present with width attribute 599 and height attribute 200, and is visible.
      const canvas = page.locator('canvas#canvas');
      await expect(canvas).toHaveCount(1);
      await expect(canvas).toHaveAttribute('width', '599');
      await expect(canvas).toHaveAttribute('height', '200');
      await expect(canvas).toBeVisible();

      // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
      await expect(page.locator('#page-footer')).toContainText(
        'Powered by Elemental Selenium and Sauce Labs',
      );
    });
  });
});
