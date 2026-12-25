// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('State reset', () => {
  test('Reload and navigation reset the rebuild counter and timer', async ({ page }) => {
    // 1. Navigate to /stale_element and click "Rebuild the list" twice.
    await page.goto('/stale_element');
    const button = page.locator('#rerender');
    const count = page.locator('#render-count');

    await button.click();
    await button.click();

    // expect: #render-count is "Rebuilt 2 times".
    await expect(count).toHaveText('Rebuilt 2 times');

    // expect: #timer-status is "Timer: off".
    await expect(page.locator('#timer-status')).toHaveText('Timer: off');

    // 2. Reload the page.
    await page.reload();

    // expect: #render-count is "Rebuilt 0 times".
    await expect(count).toHaveText('Rebuilt 0 times');

    // expect: #timer-status is "Timer: off".
    await expect(page.locator('#timer-status')).toHaveText('Timer: off');

    // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3".
    const items = page.locator('#items li');
    await expect(items).toHaveCount(3);
    await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);

    // expect: #rerender is enabled.
    await expect(button).toBeEnabled();

    // 3. Navigate to /stale_element?interval=2000.
    await page.goto('/stale_element?interval=2000');

    // expect: #timer-status text is "Timer: every 2000 ms".
    await expect(page.locator('#timer-status')).toHaveText('Timer: every 2000 ms');

    // expect: #render-count is "Rebuilt 0 times" on load.
    await expect(count).toHaveText('Rebuilt 0 times');

    // 4. Navigate back to /stale_element (without the query parameter).
    await page.goto('/stale_element');

    // expect: #timer-status is "Timer: off".
    await expect(page.locator('#timer-status')).toHaveText('Timer: off');

    // expect: #render-count is "Rebuilt 0 times".
    await expect(count).toHaveText('Rebuilt 0 times');

    // expect: Wait ~1.5 seconds and confirm #render-count is still "Rebuilt 0 times" (no leftover timer).
    // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
    await page.waitForTimeout(1500);
    await expect(count).toHaveText('Rebuilt 0 times');
  });
});
