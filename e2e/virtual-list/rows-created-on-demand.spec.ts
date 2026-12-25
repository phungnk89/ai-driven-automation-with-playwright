// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Bottom boundary and scrolling methods', () => {
  test('Far-away rows are created on demand and removed when scrolled away', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;
    let range: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
      await page.goto('/virtual_list');
      viewport = page.locator('#viewport');
      range = page.locator('#rendered-range');
      rows = page.locator('.virtual-row');

      // expect: Exactly 20 `.virtual-row` elements exist (indexes 1..20).
      await expect(rows).toHaveCount(20);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));

      // expect: `.virtual-row[data-index="9999"]` has count 0 and text "Item 9999" is not present in the DOM.
      await expect(page.locator('.virtual-row[data-index="9999"]')).toHaveCount(0);
      await expect(page.getByText('Item 9999', { exact: true })).toHaveCount(0);
    });

    await test.step('Set `#viewport.scrollTop` to 299400.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 299400;
      });
      await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 9976 to 10000 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

      // expect: `.virtual-row[data-index="9999"]` is visible with text "Item 9999".
      const row9999 = page.locator('.virtual-row[data-index="9999"]');
      await expect(row9999).toBeVisible();
      await expect(row9999).toHaveText('Item 9999');

      // expect: The last row "Item 10000" is visible.
      await expect(rows.last()).toHaveText('Item 10000');
      await expect(rows.last()).toBeVisible();

      // expect: `.virtual-row[data-index="1"]` has count 0 (top rows were removed from the DOM).
      await expect(page.locator('.virtual-row[data-index="1"]')).toHaveCount(0);

      // expect: Total `.virtual-row` count is 25.
      await expect(rows).toHaveCount(25);
    });

    await test.step('Set `#viewport.scrollTop` back to 0.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 0;
      });
      await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

      // expect: `#rendered-range` returns to "Rows in the DOM: 1 to 20 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

      // expect: Exactly 20 rows with indexes 1 through 20 exist and "Item 1" is visible.
      await expect(rows).toHaveCount(20);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
      await expect(rows.first()).toHaveText('Item 1');
      await expect(rows.first()).toBeVisible();

      // expect: `.virtual-row[data-index="9999"]` and `.virtual-row[data-index="10000"]` have count 0 again.
      await expect(page.locator('.virtual-row[data-index="9999"]')).toHaveCount(0);
      await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveCount(0);
    });
  });
});
