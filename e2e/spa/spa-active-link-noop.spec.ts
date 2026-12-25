// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Clicking the already-active link is a no-op', async ({ page }) => {
    const nav = page.locator('#spa-nav');

    let H: number;

    await test.step("Navigate to https://the-internet.herokuapp.com/spa, record history.length, and set window.__marker = 'alive'.", async () => {
      await page.goto('/spa');
      H = await page.evaluate(() => window.history.length);
      await page.evaluate(() => {
        window.__marker = 'alive';
      });

      // expect: Home is the active view and #page-loads ends with ': 0'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 0$/,
      );

      // expect: history.length is H.
      expect(H).toBe(await page.evaluate(() => window.history.length));
    });

    await test.step("Click the active 'Home' link.", async () => {
      await nav.getByRole('link', { name: 'Home' }).click();

      // expect: URL remains https://the-internet.herokuapp.com/spa.
      await expect(page).toHaveURL('/spa');

      // expect: #view-title remains 'Home' and #page-loads remains 'Page loaded once; views shown without a reload: 0'.
      await expect(page.locator('#view-title')).toHaveText('Home');
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 0',
      );

      // expect: history.length remains H and window.__marker is 'alive'.
      expect(await page.evaluate(() => window.history.length)).toBe(H);
      expect(await page.evaluate(() => window.__marker)).toBe('alive');
    });

    await test.step("Click 'About', then click 'About' again.", async () => {
      await nav.getByRole('link', { name: 'About' }).click();

      // expect: After the first click URL is /spa/about, #view-title is 'About', #page-loads ends with ': 1', and history.length is H+1.
      await expect(page).toHaveURL('/spa/about');
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 1$/,
      );
      expect(await page.evaluate(() => window.history.length)).toBe(H + 1);

      await nav.getByRole('link', { name: 'About' }).click();

      // expect: After clicking About again, URL remains /spa/about, #view-title remains 'About',
      // #page-loads still ends with ': 1', history.length remains H+1, and window.__marker is 'alive'.
      await expect(page).toHaveURL('/spa/about');
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#page-loads')).toHaveText(
        /Page loaded once; views shown without a reload: 1$/,
      );
      expect(await page.evaluate(() => window.history.length)).toBe(H + 1);
      expect(await page.evaluate(() => window.__marker)).toBe('alive');
    });
  });
});
