// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Bottom boundary and scrolling methods', () => {
  test('Mouse wheel scrolling over the viewport updates the window', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;
    let range: import('@playwright/test').Locator;
    let rows: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
      await page.goto('/virtual_list');
      viewport = page.locator('#viewport');
      range = page.locator('#rendered-range');
      rows = page.locator('.virtual-row');

      // expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
      await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
    });

    await test.step('Hover `#viewport` and perform `page.mouse.wheel(0, 300)`; wait for the scroll event to render.', async () => {
      await viewport.hover();
      await page.mouse.wheel(0, 300);
      await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

      // expect: `#viewport` scrollTop becomes 300.
      expect(await viewport.evaluate((el) => el.scrollTop)).toBe(300);

      // expect: `#rendered-range` text becomes "Rows in the DOM: 6 to 30 of 10000".
      await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

      // expect: Exactly 25 rows are rendered with indexes 6 through 30.
      await expect(rows).toHaveCount(25);
      expect(
        await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
      ).toEqual(Array.from({ length: 25 }, (_, i) => 6 + i));

      // expect: "Item 6" is visible at the top of the rendered window (inline top "150px").
      await expect(rows.first()).toHaveText('Item 6');
      await expect(rows.first()).toBeVisible();
      expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('150px');
    });
  });
});
