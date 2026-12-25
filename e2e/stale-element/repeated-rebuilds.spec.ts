// spec: specs/stale-element.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Manual list rebuilds', () => {
  test('Repeated rebuilds increment the counter and recreate identical items', async ({ page }) => {
    let button: import('@playwright/test').Locator;
    let count: import('@playwright/test').Locator;

    await test.step('Navigate to /stale_element.', async () => {
      await page.goto('/stale_element');

      // expect: #render-count is "Rebuilt 0 times".
      await expect(page.locator('#render-count')).toHaveText('Rebuilt 0 times');
    });

    await test.step('Click "Rebuild the list" three times, asserting after each click.', async () => {
      button = page.locator('#rerender');
      count = page.locator('#render-count');

      await button.click();
      // expect: After click 1: #render-count is "Rebuilt 1 time".
      await expect(count).toHaveText('Rebuilt 1 time');

      await button.click();
      // expect: After click 2: #render-count is "Rebuilt 2 times".
      await expect(count).toHaveText('Rebuilt 2 times');

      await button.click();
      // expect: After click 3: #render-count is "Rebuilt 3 times".
      await expect(count).toHaveText('Rebuilt 3 times');
    });

    await test.step('Check the list after the third rebuild.', async () => {
      // expect: #items is a single ul and #items li count is 3.
      await expect(page.locator('ul#items')).toHaveCount(1);
      await expect(page.locator('#items li')).toHaveCount(3);

      // expect: Item texts are "Item 1", "Item 2", "Item 3" with data-index "1", "2", "3" and class "item".
      expect(
        await page.locator('#items li').evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            dataIndex: el.getAttribute('data-index'),
            className: el.getAttribute('class'),
          })),
        ),
      ).toEqual([
        { text: 'Item 1', dataIndex: '1', className: 'item' },
        { text: 'Item 2', dataIndex: '2', className: 'item' },
        { text: 'Item 3', dataIndex: '3', className: 'item' },
      ]);

      // expect: #timer-status is still "Timer: off".
      await expect(page.locator('#timer-status')).toHaveText('Timer: off');
    });

    await test.step('Click "Rebuild the list" three more times.', async () => {
      await button.click();
      await button.click();
      await button.click();

      // expect: #render-count becomes "Rebuilt 6 times".
      await expect(count).toHaveText('Rebuilt 6 times');

      // expect: The list still contains exactly 3 items with the same texts and attributes.
      expect(
        await page.locator('#items li').evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            dataIndex: el.getAttribute('data-index'),
            className: el.getAttribute('class'),
          })),
        ),
      ).toEqual([
        { text: 'Item 1', dataIndex: '1', className: 'item' },
        { text: 'Item 2', dataIndex: '2', className: 'item' },
        { text: 'Item 3', dataIndex: '3', className: 'item' },
      ]);
    });
  });
});
