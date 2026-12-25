// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dismissal and duration control', () => {
  test('Custom duration from the URL auto-dismisses toasts', async ({ page }) => {
    let toast1: import('@playwright/test').Locator;
    let toast2: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/toasts?duration=1000 (same target as the page's example link).", async () => {
      await page.goto('/toasts?duration=1000');

      // expect: `#duration` value is "1000".
      await expect(page.locator('#duration')).toHaveValue('1000');

      // expect: `#toast-count` text is "Toasts shown: 0".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');
    });

    await test.step('Click "Show success toast" (#success-toast) and then "Show error toast" (#error-toast) immediately.', async () => {
      await page.locator('#success-toast').click();
      await page.locator('#error-toast').click();
      toast1 = page.locator('#toast-1');
      toast2 = page.locator('#toast-2');

      // expect: `#toast-1` (toast-success, role status) and `#toast-2` (toast-error, role alert) are both visible.
      await expect(toast1).toBeVisible();
      await expect(toast1).toHaveClass('toast toast-success');
      await expect(toast1).toHaveAttribute('role', 'status');
      await expect(toast2).toBeVisible();
      await expect(toast2).toHaveClass('toast toast-error');
      await expect(toast2).toHaveAttribute('role', 'alert');

      // expect: `#toast-count` text is "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });

    await test.step('Wait for the 1000ms timers to elapse (use an expect timeout of ~3000ms).', async () => {
      // expect: Both `#toast-1` and `#toast-2` are removed from the DOM.
      await expect(toast1).toHaveCount(0, { timeout: 3500 });
      await expect(toast2).toHaveCount(0, { timeout: 3500 });

      // expect: `#toasts` is empty.
      await expect(page.locator('#toasts > *')).toHaveCount(0);

      // expect: `#toast-count` still reads "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });
  });
});
