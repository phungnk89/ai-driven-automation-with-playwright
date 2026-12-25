// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Manual list rebuilds', () => {
  test('Rebuilding the list once updates the counter with singular wording', async ({ page }) => {
    await test.step('Navigate to /stale_element.', async () => {
      await page.goto('/stale_element');

      // expect: #render-count is "Rebuilt 0 times" and #timer-status is "Timer: off".
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');
    });

    await test.step('Click the "Rebuild the list" button (#rerender).', async () => {
      await page.locator('#rerender').click();

      // expect: #render-count becomes "Rebuilt 1 time" (singular "time", not "times").
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 1 time');

      // expect: #items li still has 3 items with texts "Item 1", "Item 2", "Item 3" and data-index "1", "2", "3".
      const items = page.locator('#items li');
      await expect(items).toHaveCount(3);
      expect(
        await items.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            dataIndex: el.getAttribute('data-index'),
          })),
        ),
      ).toEqual([
        { text: 'Item 1', dataIndex: '1' },
        { text: 'Item 2', dataIndex: '2' },
        { text: 'Item 3', dataIndex: '3' },
      ]);

      // expect: The page still has exactly one ul#items (no duplicate lists).
      await expect(page.locator('ul#items')).toHaveCount(1);

      // expect: #timer-status is still "Timer: off".
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');

      // expect: #rerender remains visible and enabled.
      await expect(page.locator('#rerender')).toBeVisible();
      await expect(page.locator('#rerender')).toBeEnabled();
    });
  });
});
