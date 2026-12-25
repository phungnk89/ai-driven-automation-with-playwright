// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Showing toasts', () => {
  test('Show success toast and default auto-dismiss', async ({ page }) => {
    let toast: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts (no query parameters).', async () => {
      await page.goto('/toasts');

      // expect: `#duration` value is "3000" and `#toasts` is empty.
      await expect(page.locator('#duration')).toHaveValue('3000');
      await expect(page.locator('#toasts > *')).toHaveCount(0);
    });

    await test.step('Click "Show success toast" (#success-toast).', async () => {
      await page.locator('#success-toast').click();
      toast = page.locator('#toast-1');
      const container = page.locator('#toasts');

      // expect: Exactly one toast is visible with id "toast-1".
      await expect(toast).toBeVisible();
      await expect(page.locator('#toasts .toast')).toHaveCount(1);

      // expect: It has classes "toast toast-success" and role "status".
      await expect(toast).toHaveClass('toast toast-success');
      await expect(toast).toHaveAttribute('role', 'status');

      // expect: Its message text is "Saved successfully".
      await expect(toast.locator('.toast-message')).toHaveText('Saved successfully');

      // expect: It contains a close button with aria-label "Close" and text "×".
      const closeButton = toast.locator('button.toast-close');
      await expect(closeButton).toHaveAttribute('aria-label', 'Close');
      await expect(closeButton).toHaveText('×');

      // expect: `#toast-count` text is "Toasts shown: 1".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');

      // expect: The toast is positioned at the top-right within `#toasts` (same right edge as the container, top "80px").
      const toastBox = await toast.boundingBox();
      const containerBox = await container.boundingBox();
      expect(toastBox).not.toBeNull();
      expect(containerBox).not.toBeNull();
      expect(Math.round(toastBox!.y)).toBe(80);
      expect(Math.round(toastBox!.x + toastBox!.width)).toBe(
        Math.round(containerBox!.x + containerBox!.width),
      );
    });

    await test.step('Wait for the default 3000ms timer to elapse.', async () => {
      // expect: `#toast-1` is removed from the DOM (use an expect timeout of at least 5000ms).
      await expect(toast).toHaveCount(0, { timeout: 6000 });

      // expect: `#toasts` is empty again.
      await expect(page.locator('#toasts > *')).toHaveCount(0);

      // expect: `#toast-count` still reads "Toasts shown: 1" (the counter never decrements).
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
    });
  });
});
