// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Consistency and reset behavior', () => {
  test('Reload resets scroll position and rendered window', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    await page.goto('/virtual_list');
    const viewport = page.locator('#viewport');
    const range = page.locator('#rendered-range');
    const rows = page.locator('.virtual-row');

    // expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
    expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
    await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

    // 2. Set `#viewport.scrollTop` to 999999.
    await viewport.evaluate((el) => {
      el.scrollTop = 999999;
    });
    await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

    // expect: `#rendered-range` shows "Rows in the DOM: 9982 to 10000 of 10000" and "Item 10000" is visible.
    await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');
    await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveText('Item 10000');
    await expect(page.locator('.virtual-row[data-index="10000"]')).toBeVisible();

    // 3. Reload the page and wait for load.
    await page.reload({ waitUntil: 'load' });

    // expect: `#viewport` scrollTop is 0.
    expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);

    // expect: `#rendered-range` text is "Rows in the DOM: 1 to 20 of 10000".
    await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

    // expect: Exactly 20 rows are rendered with indexes 1 through 20 and first row inline top "0px".
    await expect(rows).toHaveCount(20);
    expect(
      await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
    ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('0px');

    // expect: `.virtual-row[data-index="10000"]` has count 0.
    await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveCount(0);
  });
});
