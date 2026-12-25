// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Timer mode (?interval query parameter)', () => {
  test('Manual rebuilds combine with an active timer', async ({ page }) => {
    // 1. Navigate to /stale_element?interval=6000 (timer enabled but no automatic tick expected during the test).
    await page.goto('/stale_element?interval=6000');

    // expect: #timer-status text is "Timer: every 6000 ms".
    await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');

    // expect: #render-count text is "Rebuilt 0 times".
    await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

    // 2. Click "Rebuild the list" once.
    await page.locator('#rerender').click();

    // expect: #render-count becomes "Rebuilt 1 time".
    await expect(page.locator('#render-count')).toHaveText('Rebuilt 1 time');

    // expect: #timer-status is still "Timer: every 6000 ms".
    await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');

    // 3. Click "Rebuild the list" again.
    await page.locator('#rerender').click();

    // expect: #render-count becomes "Rebuilt 2 times".
    await expect(page.locator('#render-count')).toHaveText('Rebuilt 2 times');

    // expect: #timer-status is still "Timer: every 6000 ms".
    await expect(page.locator('#timer-status')).toHaveText('Timer: every 6000 ms');

    // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
    const items = page.locator('#items li');
    await expect(items).toHaveCount(3);
    await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
    expect(
      await items.evaluateAll((els) => els.map((el) => el.getAttribute('data-index'))),
    ).toEqual(['1', '2', '3']);
  });
});
