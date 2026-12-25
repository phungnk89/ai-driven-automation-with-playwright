// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Showing toasts', () => {
  test('Show error and info toasts with roles and vertical stacking', async ({ page }) => {
    let toast1: import('@playwright/test').Locator;
    let toast2: import('@playwright/test').Locator;
    let box2: { x: number; y: number; width: number; height: number } | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0 so toasts stay open.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#duration` value is "0" and `#toasts` is empty.
      await expect(page.locator('#duration')).toHaveValue('0');
      await expect(page.locator('#toasts > *')).toHaveCount(0);
    });

    await test.step('Click "Show error toast" (#error-toast).', async () => {
      await page.locator('#error-toast').click();

      // expect: `#toast-1` is visible with classes "toast toast-error" and role "alert".
      toast1 = page.locator('#toast-1');
      await expect(toast1).toBeVisible();
      await expect(toast1).toHaveClass('toast toast-error');
      await expect(toast1).toHaveAttribute('role', 'alert');

      // expect: Its message text is "Something went wrong".
      await expect(toast1.locator('.toast-message')).toHaveText('Something went wrong');

      // expect: `#toast-count` text is "Toasts shown: 1".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
    });

    await test.step('Click "Show info toast" (#info-toast).', async () => {
      await page.locator('#info-toast').click();

      // expect: `#toast-2` is visible with classes "toast toast-info" and role "status".
      toast2 = page.locator('#toast-2');
      await expect(toast2).toBeVisible();
      await expect(toast2).toHaveClass('toast toast-info');
      await expect(toast2).toHaveAttribute('role', 'status');

      // expect: Its message text is "Here is some information".
      await expect(toast2.locator('.toast-message')).toHaveText('Here is some information');

      // expect: `#toast-count` text is "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });

    await test.step('Compare toast geometry.', async () => {
      // expect: `#toasts` contains `#toast-1` followed by `#toast-2` in DOM order.
      const ids = await page.locator('#toasts > *').evaluateAll((els) => els.map((el) => el.id));
      expect(ids).toEqual(['toast-1', 'toast-2']);

      // expect: `#toast-2` has the same width and right edge as `#toast-1`.
      const box1 = await toast1.boundingBox();
      box2 = await toast2.boundingBox();
      expect(box1).not.toBeNull();
      expect(box2).not.toBeNull();
      expect(Math.round(box2!.width)).toBe(Math.round(box1!.width));
      expect(Math.round(box2!.x + box2!.width)).toBe(Math.round(box1!.x + box1!.width));

      // expect: `#toast-2` is positioned below `#toast-1` (observed tops 128px vs 80px, a 48px pitch).
      expect(Math.round(box1!.y)).toBe(80);
      expect(Math.round(box2!.y)).toBe(128);
      expect(Math.round(box2!.y - box1!.y)).toBe(48);
    });

    await test.step('Click "Show success toast" (#success-toast).', async () => {
      await page.locator('#success-toast').click();

      // expect: `#toast-3` is appended below `#toast-2` with classes "toast toast-success" and role "status".
      const toast3 = page.locator('#toast-3');
      await expect(toast3).toBeVisible();
      await expect(toast3).toHaveClass('toast toast-success');
      await expect(toast3).toHaveAttribute('role', 'status');
      const box3 = await toast3.boundingBox();
      expect(box3).not.toBeNull();
      expect(Math.round(box3!.y - box2!.y)).toBe(48);

      // expect: `#toast-3` top is 176px and `#toast-count` text is "Toasts shown: 3".
      expect(Math.round(box3!.y)).toBe(176);
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
    });
  });
});
