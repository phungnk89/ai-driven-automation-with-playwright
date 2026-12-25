// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Timer mode (?interval query parameter)', () => {
  test('The minimum interval of 500 ms rebuilds repeatedly', async ({ page }) => {
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to /stale_element?interval=500.', async () => {
      await page.goto('/stale_element?interval=500');

      // expect: #timer-status text is "Timer: every 500 ms".
      await expect(page.locator('#timer-status')).toHaveText('Timer: every 500 ms');

      // expect: #items li count is 3.
      items = page.locator('#items li');
      await expect(items).toHaveCount(3);
    });

    await test.step('Poll the number parsed from #render-count ("Rebuilt N time(s)") until it reaches at least 2.', async () => {
      const parseCount = async (): Promise<number> => {
        const text = (await page.locator('#render-count').textContent()) ?? '';
        const match = text.match(/^Rebuilt (\d+) times?$/);
        return match ? parseInt(match[1], 10) : 0;
      };
      await expect
        .poll(parseCount, { timeout: 5000, intervals: [100, 200, 300] })
        .toBeGreaterThanOrEqual(2);

      // expect: The parsed rebuild count is >= 2.
      expect(await parseCount()).toBeGreaterThanOrEqual(2);

      // expect: #timer-status is still "Timer: every 500 ms".
      await expect(page.locator('#timer-status')).toHaveText('Timer: every 500 ms');

      // expect: #items still has exactly one ul with 3 items: "Item 1", "Item 2", "Item 3".
      await expect(page.locator('ul#items')).toHaveCount(1);
      await expect(items).toHaveCount(3);
      await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
    });

    await test.step('Inspect the rebuilding state after the wait.', async () => {
      // expect: The first item still has class "item" and data-index "1".
      await expect(items.first()).toHaveAttribute('class', 'item');
      await expect(items.first()).toHaveAttribute('data-index', '1');

      // expect: #rerender is still visible and enabled.
      await expect(page.locator('#rerender')).toBeVisible();
      await expect(page.locator('#rerender')).toBeEnabled();
    });
  });
});
