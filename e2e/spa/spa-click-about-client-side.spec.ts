// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Clicking About swaps the view without a full page reload', async ({ page }) => {
    await test.step("Navigate to https://the-internet.herokuapp.com/spa and set a window marker (window.__marker = 'alive').", async () => {
      await page.goto('/spa');
      await page.evaluate(() => {
        window.__marker = 'alive';
      });

      // expect: URL is https://the-internet.herokuapp.com/spa and #view-title reads 'Home'.
      await expect(page).toHaveURL('/spa');
      await expect(page.locator('#view-title')).toHaveText('Home');
    });

    await test.step("Click the 'About' link in #spa-nav.", async () => {
      await page.locator('#spa-nav').getByRole('link', { name: 'About' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 1',
      );

      // expect: window.__marker is still 'alive' (no page reload occurred).
      expect(await page.evaluate(() => window.__marker)).toBe('alive');

      // expect: #spa-nav a[aria-current="page"] is About only; Home loses aria-current.
      await expect(page.locator('#spa-nav a[aria-current="page"]')).toHaveCount(1);
      await expect(page.locator('#spa-nav a[aria-current="page"]')).toHaveText('About');
      await expect(
        page.locator('#spa-nav').getByRole('link', { name: 'Home' }),
      ).not.toHaveAttribute('aria-current', /.*/);

      // expect: Exactly one h4 exists in #content.
      await expect(page.locator('#content h4')).toHaveCount(1);
    });
  });
});
