// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and page state', () => {
  test('Reload resets toast state and counter', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#duration` value is "0".
      await expect(page.locator('#duration')).toHaveValue('0');
    });

    await test.step('Click "Show success toast" and "Show error toast".', async () => {
      await page.locator('#success-toast').click();
      await page.locator('#error-toast').click();

      // expect: Two toasts are visible and `#toast-count` text is "Toasts shown: 2".
      await expect(page.locator('#toasts .toast')).toHaveCount(2);
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: `#toast-count` text is "Toasts shown: 0".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');

      // expect: `#toasts` is empty (no toasts survive reload).
      await expect(page.locator('#toasts > *')).toHaveCount(0);

      // expect: `#duration` value is still "0" because the URL parameter is re-applied.
      await expect(page.locator('#duration')).toHaveValue('0');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts (no query), click "Show info toast", then reload.', async () => {
      await page.goto('/toasts');
      await page.locator('#info-toast').click();

      // expect: Before reload `#toast-1` is visible with count "Toasts shown: 1".
      await expect(page.locator('#toast-1')).toBeVisible();
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
      await page.reload();

      // expect: After reload `#duration` value is the default "3000", `#toast-count` is "Toasts shown: 0" and `#toasts` is empty.
      await expect(page.locator('#duration')).toHaveValue('3000');
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
      await expect(page.locator('#toasts > *')).toHaveCount(0);
    });
  });
});
