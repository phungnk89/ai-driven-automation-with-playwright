// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Bottom boundary and scrolling methods', () => {
  test('Scrolling to the bottom renders and clamps the final window', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;
    let range: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
      await page.goto('/virtual_list');
      viewport = page.locator('#viewport');
      range = page.locator('#rendered-range');
      rows = page.locator('.virtual-row');

      // expect: Initial range is "Rows in the DOM: 1 to 20 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
    });

    await test.step('Set `#viewport.scrollTop` to 999999 (beyond max scroll) and wait for the scroll render.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 999999;
      });
      await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

      // expect: `#viewport` scrollTop is clamped to 299602 (max scroll = 300000 - 398).
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(299602);

      // expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

      // expect: Exactly 19 `.virtual-row` elements are rendered with consecutive indexes 9982 through 10000.
      await expect(rows).toHaveCount(19);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 19 }, (_, i) => 9982 + i));

      // expect: The first row is "Item 9982" with inline top "299430px" and the last row is "Item 10000" with inline top "299970px".
      await expect(rows.first()).toHaveText('Item 9982');
      await expect(rows.last()).toHaveText('Item 10000');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('299430px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('299970px');

      // expect: No `.virtual-row` has a `data-index` greater than 10000.
      const maxIndex = Math.max(
        ...(await rows.evaluateAll((els) =>
          els.map((el) => Number(el.getAttribute('data-index'))),
        )),
      );
      expect(maxIndex).toBeLessThanOrEqual(10000);
    });

    await test.step('Set `#viewport.scrollTop` to 299400.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 299400;
      });
      await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

      // expect: `#rendered-range` text becomes "Rows in the DOM: 9976 to 10000 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

      // expect: Exactly 25 rows are rendered, indexes 9976 through 10000; first "Item 9976" top "299250px", last "Item 10000" top "299970px".
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => 9976 + i));
      await expect(rows.first()).toHaveText('Item 9976');
      await expect(rows.last()).toHaveText('Item 10000');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('299250px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('299970px');
    });
  });
});
