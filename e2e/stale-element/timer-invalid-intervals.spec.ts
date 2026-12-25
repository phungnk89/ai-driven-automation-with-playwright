// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Timer mode (?interval query parameter)', () => {
  test('Values below 500 ms and malformed intervals keep the timer off', async ({ page }) => {
    await test.step('For each value in ["499", "0", "-1000", "abc", "500.5", ""], navigate to /stale_element?interval=<value>.', async () => {
      for (const value of ['499', '0', '-1000', 'abc', '500.5', '']) {
        await page.goto(`/stale_element?interval=${value}`);

        // expect: For every value #timer-status text is "Timer: off".
        await expect(page.locator('#timer-status')).toHaveText('Timer: off');

        // expect: For every value #render-count text is "Rebuilt 0 times" on load.
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

        // 2. Wait ~1.2 seconds and re-read the counter.
        // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
        await page.waitForTimeout(1200);

        // expect: #render-count is still "Rebuilt 0 times" for each tested value (no automatic rebuilds occur).
        await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

        // expect: #items li count remains 3.
        await expect(page.locator('#items li')).toHaveCount(3);
      }
    });

    await test.step('Navigate to /stale_element?interval (parameter without a value) and wait ~1.2 seconds.', async () => {
      await page.goto('/stale_element?interval');
      // eslint-disable-next-line playwright/no-wait-for-timeout -- negative timing window: no timer should fire
      await page.waitForTimeout(1200);

      // expect: #timer-status is "Timer: off" and #render-count remains "Rebuilt 0 times".
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
    });

    await test.step('Navigate to /stale_element?interval=0500 (digits-only boundary value).', async () => {
      await page.goto('/stale_element?interval=0500');

      // expect: #timer-status text is "Timer: every 0500 ms" (the raw string is preserved in the label).
      await expect(page.locator('#timer-status')).toHaveText('Timer: every 0500 ms');

      // expect: Polling #render-count shows the counter advances to at least 1 within ~3 s.
      await expect
        .poll(
          async () => {
            const text = (await page.locator('#render-count').textContent()) ?? '';
            const match = text.match(/^Rebuilt (\d+) times?$/);
            return match ? parseInt(match[1], 10) : 0;
          },
          { timeout: 5000 },
        )
        .toBeGreaterThanOrEqual(1);

      // expect: #items still contains 3 items with texts "Item 1", "Item 2", "Item 3".
      const items = page.locator('#items li');
      await expect(items).toHaveCount(3);
      await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
    });
  });
});
