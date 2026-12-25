// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SPA Routing', () => {
  test('Reloading an SPA route keeps the view but resets the counter', async ({ page }) => {
    await test.step("Navigate to https://the-internet.herokuapp.com/spa and click 'About'.", async () => {
      await page.goto('/spa');
      await page.locator('#spa-nav').getByRole('link', { name: 'About' }).click();

      // expect: URL is https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: #view-title reads 'About' and #page-loads reads 'Page loaded once; views shown without a reload: 1'.
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 1',
      );
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: URL remains https://the-internet.herokuapp.com/spa/about.
      await expect(page).toHaveURL('/spa/about');

      // expect: Page title is 'The Internet' and heading 'SPA Routing' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

      // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'
      // (server renders the route directly).
      await expect(page.locator('#view-title')).toHaveText('About');
      await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

      // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
      await expect(page.locator('#page-loads')).toHaveText(
        'Page loaded once; views shown without a reload: 0',
      );

      // expect: About still has aria-current="page".
      await expect(page.locator('#spa-nav').getByRole('link', { name: 'About' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });
  });
});
