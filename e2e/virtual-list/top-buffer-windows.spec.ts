// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial render and windowing', () => {
  test('Small scroll offsets keep the buffer window anchored at item 1', async ({ page }) => {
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

    await test.step('Set `#viewport.scrollTop` to 100.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 100;
      });
      await expect(range).toHaveText('Rows in the DOM: 1 to 23 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 1 to 23 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 1 to 23 of 10000');

      // expect: Exactly 23 rows are rendered, indexes 1 through 23; the last row "Item 23" has inline top "660px".
      await expect(rows).toHaveCount(23);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
      await expect(rows.last()).toHaveText('Item 23');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('660px');
    });

    await test.step('Set `#viewport.scrollTop` to 150.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 150;
      });
      await expect(range).toHaveText('Rows in the DOM: 1 to 25 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 1 to 25 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 1 to 25 of 10000');

      // expect: Exactly 25 rows are rendered, indexes 1 through 25; the last row "Item 25" has inline top "720px".
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
      await expect(rows.last()).toHaveText('Item 25');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('720px');
    });

    await test.step('Set `#viewport.scrollTop` to 300.', async () => {
      await viewport.evaluate((el) => {
        el.scrollTop = 300;
      });
      await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

      // expect: `#rendered-range` text is "Rows in the DOM: 6 to 30 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

      // expect: Exactly 25 rows are rendered, indexes 6 through 30.
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => 6 + i));

      // expect: The first row is "Item 6" with inline top "150px" and the last row is "Item 30" with inline top "870px".
      await expect(rows.first()).toHaveText('Item 6');
      await expect(rows.last()).toHaveText('Item 30');
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('150px');
      expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('870px');
    });
  });
});
