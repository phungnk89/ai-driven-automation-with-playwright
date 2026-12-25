// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dismissal and duration control', () => {
  test('Manual close removes only the selected toast and reflows the stack', async ({ page }) => {
    let toast1: import('@playwright/test').Locator;
    let toast2: import('@playwright/test').Locator;
    let toast3: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#duration` value is "0" and no toasts are present.
      await expect(page.locator('#duration')).toHaveValue('0');
      await expect(page.locator('#toasts > *')).toHaveCount(0);
    });

    await test.step('Click "Show success toast", "Show error toast" and "Show info toast" in that order.', async () => {
      await page.locator('#success-toast').click();
      await page.locator('#error-toast').click();
      await page.locator('#info-toast').click();
      toast1 = page.locator('#toast-1');
      toast2 = page.locator('#toast-2');
      toast3 = page.locator('#toast-3');

      // expect: `#toast-1`, `#toast-2` and `#toast-3` are visible in order with tops 80px, 128px and 176px.
      await expect(toast1).toBeVisible();
      await expect(toast2).toBeVisible();
      await expect(toast3).toBeVisible();
      const tops = async () => {
        const boxes = await Promise.all([
          toast1.boundingBox(),
          toast2.boundingBox(),
          toast3.boundingBox(),
        ]);
        return boxes.map((box) => (box ? Math.round(box.y) : null));
      };
      expect(await tops()).toEqual([80, 128, 176]);

      // expect: `#toast-count` text is "Toasts shown: 3".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
    });

    await test.step('Click the close button (`button.toast-close`) inside `#toast-2`.', async () => {
      await toast2.locator('button.toast-close').click();

      // expect: `#toast-2` is removed from the DOM.
      await expect(toast2).toHaveCount(0);

      // expect: `#toast-1` and `#toast-3` remain visible.
      await expect(toast1).toBeVisible();
      await expect(toast3).toBeVisible();

      // expect: `#toast-3` moves up into the second slot (top 128px) while `#toast-1` stays at 80px.
      const box1 = await toast1.boundingBox();
      const box3 = await toast3.boundingBox();
      expect(Math.round(box1!.y)).toBe(80);
      expect(Math.round(box3!.y)).toBe(128);

      // expect: `#toast-count` still reads "Toasts shown: 3".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
    });

    await test.step('Click the close buttons of `#toast-1` and `#toast-3`.', async () => {
      await toast1.locator('button.toast-close').click();
      await toast3.locator('button.toast-close').click();

      // expect: `#toasts` is empty.
      await expect(page.locator('#toasts > *')).toHaveCount(0);

      // expect: `#toast-count` still reads "Toasts shown: 3".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 3');
    });
  });
});
