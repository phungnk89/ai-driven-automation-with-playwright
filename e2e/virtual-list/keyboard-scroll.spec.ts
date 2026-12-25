// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Bottom boundary and scrolling methods', () => {
  test('Keyboard scrolling with PageDown and End', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;
    let range: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list and focus `#viewport`.', async () => {
      await page.goto('/virtual_list');
      viewport = page.locator('#viewport');
      range = page.locator('#rendered-range');
      rows = page.locator('.virtual-row');

      await viewport.focus();

      // expect: `#viewport` is focused (it has tabindex "0") and scrollTop is 0.
      await expect(viewport).toBeFocused();
      await expect(viewport).toHaveAttribute('tabindex', '0');
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
    });

    await test.step('Press PageDown and wait for the scroll render.', async () => {
      await page.keyboard.press('PageDown');
      await expect(range).toHaveText('Rows in the DOM: 7 to 32 of 10000');

      // expect: `#viewport` scrollTop becomes 358.
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(358);

      // expect: `#rendered-range` text becomes "Rows in the DOM: 7 to 32 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 7 to 32 of 10000');

      // expect: Range 7 to 32 (26 rows) is rendered with indexes 7 through 32, first "Item 7".
      await expect(rows).toHaveCount(26);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 26 }, (_, i) => 7 + i));
      await expect(rows.first()).toHaveText('Item 7');
    });

    await test.step('Press End and wait for the scroll render.', async () => {
      await page.keyboard.press('End');
      await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

      // expect: `#viewport` scrollTop becomes 299602.
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(299602);

      // expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

      // expect: "Item 10000" is visible and rows count is 19.
      await expect(rows).toHaveCount(19);
      await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveText('Item 10000');
      await expect(page.locator('.virtual-row[data-index="10000"]')).toBeVisible();
    });
  });
});
