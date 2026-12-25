// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and page state', () => {
  test('Non-positive or blank duration input keeps toasts open', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/toasts.
    await page.goto('/toasts');

    // expect: `#duration` value is "3000".
    await expect(page.locator('#duration')).toHaveValue('3000');

    // 2. Fill `#duration` with "-1000" and click "Show info toast" (#info-toast).
    const duration = page.locator('#duration');
    await duration.fill('-1000');
    await page.locator('#info-toast').click();
    const toast1 = page.locator('#toast-1');

    // expect: `#duration` value is "-1000" and `validity.rangeUnderflow` is true.
    await expect(duration).toHaveValue('-1000');
    expect(await duration.evaluate((el: HTMLInputElement) => el.validity.rangeUnderflow)).toBe(
      true,
    );

    // expect: `#toast-1` is visible and `#toast-count` text is "Toasts shown: 1".
    await expect(toast1).toBeVisible();
    await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');

    // 3. Wait 3500ms.
    // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
    await page.waitForTimeout(3500);

    // expect: `#toast-1` is still visible (negative duration is treated as no auto-dismiss).
    await expect(toast1).toBeVisible();

    // 4. Fill `#duration` with "" (empty) and click "Show error toast" (#error-toast).
    await duration.fill('');
    await page.locator('#error-toast').click();
    const toast2 = page.locator('#toast-2');

    // expect: `#duration` value is "" and `#toast-2` (toast-error, role alert) is visible.
    await expect(duration).toHaveValue('');
    await expect(toast2).toBeVisible();
    await expect(toast2).toHaveClass('toast toast-error');
    await expect(toast2).toHaveAttribute('role', 'alert');

    // expect: `#toast-count` text is "Toasts shown: 2".
    await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');

    // 5. Wait 3500ms.
    // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
    await page.waitForTimeout(3500);

    // expect: Both `#toast-1` and `#toast-2` are still visible.
    await expect(toast1).toBeVisible();
    await expect(toast2).toBeVisible();

    // 6. Close both toasts with their close buttons.
    await toast1.locator('button.toast-close').click();
    await toast2.locator('button.toast-close').click();

    // expect: `#toasts` is empty and `#toast-count` still reads "Toasts shown: 2".
    await expect(page.locator('#toasts > *')).toHaveCount(0);
    await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
  });
});
