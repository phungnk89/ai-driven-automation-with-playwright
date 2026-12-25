// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial render and windowing', () => {
  test('Window boundaries at arbitrary scroll offsets follow the 30px row math', async ({
    page,
  }) => {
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

    await test.step('Set `#viewport.scrollTop` to 600.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 600;
      });
      await expect(range).toHaveText('Rows in the DOM: 16 to 40 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 16 to 40 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 16 to 40 of 10000');

      // expect: Exactly 25 rows are rendered, indexes 16 through 40; first "Item 16" top "450px", last "Item 40" top "1170px".
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => 16 + i));
      await expect(rows.first()).toHaveText('Item 16');
      await expect(rows.last()).toHaveText('Item 40');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('450px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('1170px');
    });

    await test.step('Set `#viewport.scrollTop` to 1000.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 1000;
      });
      await expect(range).toHaveText('Rows in the DOM: 29 to 53 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 29 to 53 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 29 to 53 of 10000');

      // expect: Exactly 25 rows are rendered, indexes 29 through 53; first "Item 29" top "840px", last "Item 53" top "1560px".
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => 29 + i));
      await expect(rows.first()).toHaveText('Item 29');
      await expect(rows.last()).toHaveText('Item 53');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('840px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('1560px');
    });
  });
});
