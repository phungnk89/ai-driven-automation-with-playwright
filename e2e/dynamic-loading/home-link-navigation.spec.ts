// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic Loading index page and navigation', () => {
  test('Header home link leads back to the Dynamic Loading index', async ({ page }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/dynamic_loading/1.', async () => {
      await page.goto('/dynamic_loading/1');
      await expect(page).toHaveURL('/dynamic_loading/1');
      await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
      await expect(page.locator('a[href="/dynamic_loading"]')).toHaveCount(0);
    });

    await test.step("Click the header link 'The Internet: home'.", async () => {
      await page.getByRole('link', { name: 'The Internet: home' }).click();
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { name: 'Welcome to the-internet', level: 1 }),
      ).toBeVisible();
    });

    await test.step("Click the link 'Dynamic Loading' in the list of examples.", async () => {
      await page.locator('a[href="/dynamic_loading"]').click();
      await expect(page).toHaveURL('/dynamic_loading');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'Example 1: Element on page that is hidden',
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'Example 2: Element rendered after the fact',
        }),
      ).toBeVisible();
    });
  });
});
