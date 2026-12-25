// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dismissal and duration control', () => {
  test('Duration zero keeps toasts open and later duration changes apply only to new toasts', async ({
    page,
  }) => {
    let toast1: import('@playwright/test').Locator;
    let toast2: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/toasts?duration=0.', async () => {
      await page.goto('/toasts?duration=0');

      // expect: `#duration` value is "0".
      await expect(page.locator('#duration')).toHaveValue('0');
    });

    await test.step('Click "Show success toast" (#success-toast) and wait 3500ms.', async () => {
      await page.locator('#success-toast').click();
      toast1 = page.locator('#toast-1');
      await expect(toast1).toBeVisible();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: toast must stay visible past the auto-dismiss threshold
      await page.waitForTimeout(3500);

      // expect: `#toast-1` remains visible after the wait (no auto-dismiss for duration 0).
      await expect(toast1).toBeVisible();

      // expect: `#toast-count` text is "Toasts shown: 1".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 1');
    });

    await test.step('Fill `#duration` with "500", then click "Show info toast" (#info-toast).', async () => {
      await page.locator('#duration').fill('500');
      await page.locator('#info-toast').click();
      toast2 = page.locator('#toast-2');

      // expect: `#toast-2` is immediately visible with classes "toast toast-info".
      await expect(toast2).toBeVisible();
      await expect(toast2).toHaveClass('toast toast-info');

      // expect: `#toast-count` text is "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });

    await test.step('Wait for the 500ms timer of the new toast.', async () => {
      // expect: `#toast-2` is removed from the DOM (expect timeout ~2500ms).
      await expect(toast2).toHaveCount(0, { timeout: 2500 });

      // expect: The earlier `#toast-1` is still visible because its timer was 0 when it was created.
      await expect(toast1).toBeVisible();
    });

    await test.step('Click the close button inside `#toast-1`.', async () => {
      await toast1.locator('button.toast-close').click();

      // expect: `#toast-1` is removed and `#toasts` is empty.
      await expect(toast1).toHaveCount(0);
      await expect(page.locator('#toasts > *')).toHaveCount(0);

      // expect: `#toast-count` still reads "Toasts shown: 2".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 2');
    });
  });
});
