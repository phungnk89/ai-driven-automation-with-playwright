// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and page state', () => {
  test('Keyboard activation and close', async ({ page }) => {
    let toast1: import('@playwright/test').Locator;
    let toast2: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#toasts` has aria-live="polite" and is empty.
      await expect(page.locator('#toasts')).toHaveAttribute('aria-live', 'polite');
      await expect(page.locator('#toasts > *')).toHaveCount(0);
    });

    await test.step('Focus `#success-toast` and press Enter.', async () => {
      await page.locator('#success-toast').focus();
      await page.keyboard.press('Enter');
      toast1 = page.locator('#toast-1');

      // expect: `#toast-1` is visible with role "status" and message "Saved successfully".
      await expect(toast1).toBeVisible();
      await expect(toast1).toHaveAttribute('role', 'status');
      await expect(toast1.locator('.toast-message')).toHaveText('Saved successfully');

      // expect: `#toast-count` text is "Toasts shown: 1".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
    });

    await test.step('Focus `#info-toast` and press Space.', async () => {
      await page.locator('#info-toast').focus();
      await page.keyboard.press('Space');
      toast2 = page.locator('#toast-2');

      // expect: `#toast-2` is visible with role "status" and message "Here is some information".
      await expect(toast2).toBeVisible();
      await expect(toast2).toHaveAttribute('role', 'status');
      await expect(toast2.locator('.toast-message')).toHaveText('Here is some information');

      // expect: `#toast-count` text is "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });

    await test.step('Focus the close button inside `#toast-1` and press Enter.', async () => {
      await toast1.locator('button.toast-close').focus();
      await page.keyboard.press('Enter');

      // expect: `#toast-1` is removed from the DOM.
      await expect(toast1).toHaveCount(0);

      // expect: `#toast-2` remains visible.
      await expect(toast2).toBeVisible();

      // expect: `#toast-count` still reads "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });
  });
});
