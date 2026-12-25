// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Unknown and trailing-slash SPA paths return 404 without the SPA view', async ({ page }) => {
    let response: import('@playwright/test').Response | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/spa/unknown.', async () => {
      response = await page.goto('/spa/unknown');

      // expect: Response status is 404.
      expect(response?.status()).toBe(404);

      // expect: URL stays https://the-internet.herokuapp.com/spa/unknown.
      await expect(page).toHaveURL('/spa/unknown');

      // expect: #spa-view, #view-title, #view-text, and #page-loads are absent (count 0).
      await expect(page.locator('#spa-view')).toHaveCount(0);
      await expect(page.locator('#view-title')).toHaveCount(0);
      await expect(page.locator('#view-text')).toHaveCount(0);
      await expect(page.locator('#page-loads')).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/spa/about/ (trailing slash).', async () => {
      response = await page.goto('/spa/about/');

      // expect: Response status is 404.
      expect(response?.status()).toBe(404);

      // expect: URL stays https://the-internet.herokuapp.com/spa/about/.
      await expect(page).toHaveURL('/spa/about/');

      // expect: #view-title and #spa-view are absent.
      await expect(page.locator('#view-title')).toHaveCount(0);
      await expect(page.locator('#spa-view')).toHaveCount(0);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/spa.', async () => {
      response = await page.goto('/spa');

      // expect: Response status is 200 and heading 'SPA Routing' is visible.
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

      // expect: #view-title reads 'Home' and #page-loads ends with ': 0', confirming the SPA itself still loads.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 0$/,
      );
    });
  });
});
