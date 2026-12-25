// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial render and windowing', () => {
  test('Scrolling to the middle renders the matching window', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;
    let range: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
      await page.goto('/virtual_list');
      viewport = page.locator('#viewport');
      range = page.locator('#rendered-range');
      rows = page.locator('.virtual-row');

      // expect: `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
    });

    await test.step('Set `#viewport.scrollTop` to 150000 (via `locator.evaluate`) and wait for the scroll render.', async () => {
      await viewport.evaluate((el, top) => {
        el.scrollTop = top;
      }, 150000);

      // expect: `#viewport` scrollTop is 150000.
      await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(150000);

      // expect: `#rendered-range` text becomes "Rows in the DOM: 4996 to 5020 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');

      // expect: Exactly 25 `.virtual-row` elements are rendered with consecutive `data-index` values 4996 through 5020.
      await expect(rows).toHaveCount(25);
      const expected = Array.from({ length: 25 }, (_, i) => 4996 + i);
      await expect
        .poll(() =>
          rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        )
        .toEqual(expected);

      // expect: The first row is "Item 4996" with inline top "149850px" and the last row is "Item 5020" with inline top "150570px".
      await expect(rows.first()).toHaveText('Item 4996');
      await expect(rows.last()).toHaveText('Item 5020');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('149850px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('150570px');

      // expect: All 25 data-index values are unique and no row outside 4996..5020 exists.
      const indexes = await rows.evaluateAll((els) =>
        els.map((el) => Number(el.getAttribute('data-index'))),
      );
      expect(new Set(indexes).size).toBe(25);
      expect(indexes.every((index) => index >= 4996 && index <= 5020)).toBe(true);
    });
  });
});
