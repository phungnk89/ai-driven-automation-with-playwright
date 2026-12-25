// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic Loading index page and navigation', () => {
  test('Skip to content link is the first Tab stop and jumps to main content', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_loading.', async () => {
      await page.goto('/dynamic_loading');
      await expect(page).toHaveURL('/dynamic_loading');
      await expect(
        page.getByRole('heading', {
          name: 'Dynamically Loaded Page Elements',
          level: 3,
        }),
      ).toBeVisible();
    });

    await test.step('Press Tab once.', async () => {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    });

    await test.step('Press Enter.', async () => {
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/dynamic_loading#content');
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
      await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
    });
  });
});
