// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Timer mode (?interval query parameter)', () => {
  test('Enabling the timer with ?interval=2000 rebuilds the list automatically', async ({
    page,
  }) => {
    let items: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/stale_element?interval=2000.', async () => {
      await page.goto('/stale_element?interval=2000');

      // expect: #timer-status text is "Timer: every 2000 ms".
      await expect(page.locator('#timer-status')).toHaveText('Timer: every 2000 ms');

      // expect: #render-count text is "Rebuilt 0 times" on load.
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');

      // expect: #items li count is 3 with texts "Item 1", "Item 2", "Item 3".
      items = page.locator('#items li');
      await expect(items).toHaveCount(3);
      await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
    });

    await test.step('Wait for the counter to change without clicking anything (poll with a timeout of ~5 s).', async () => {
      // expect: #render-count is no longer "Rebuilt 0 times".
      await expect(page.locator('#render-count')).not.toHaveText('Rebuilt 0 times', {
        timeout: 6000,
      });

      // expect: #render-count matches /^Rebuilt [1-9]\d* times?$/ (do not assert an exact count while the timer is running).
      await expect(page.locator('#render-count')).toHaveText(/^Rebuilt [1-9]\d* times?$/);

      // expect: #items still contains exactly 3 items with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
      await expect(items).toHaveCount(3);
      await expect(items).toHaveText(['Item 1', 'Item 2', 'Item 3']);
      expect(
        await items.evaluateAll((els) => els.map((el) => el.getAttribute('data-index'))),
      ).toEqual(['1', '2', '3']);

      // expect: #rerender is still visible and enabled.
      await expect(page.locator('#rerender')).toBeVisible();
      await expect(page.locator('#rerender')).toBeEnabled();
    });
  });
});
