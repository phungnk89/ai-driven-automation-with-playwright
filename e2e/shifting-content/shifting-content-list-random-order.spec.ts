// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { SORTED_LIST_LINES, expectListStructure, readListLines } from '../../utils/shiftingContent';

test.describe('Shifting Content', () => {
  test('List page uses br-separated lines with randomized order on each load', async ({ page }) => {
    let row: import('@playwright/test').Locator;
    let firstLines: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/list.', async () => {
      await page.goto('/shifting_content/list');

      // expect: Heading 'Shifting Content: List' is visible and the explanatory paragraph about dynamic content is visible.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
      ).toBeVisible();
      const paragraph = page.locator('#content .example p');
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText('dynamic content');

      // expect: There are no ul, li, or a elements inside #content.
      await expect(page.locator('#content ul')).toHaveCount(0);
      await expect(page.locator('#content li')).toHaveCount(0);
      await expect(page.locator('#content a')).toHaveCount(0);

      // expect: The content row .example .large-6 contains 10 <br> elements and five text lines separated by <br><br>.
      row = page.locator('.example .large-6');
      await expect(row).toHaveCount(1);
      expect(await row.evaluate((el) => el.querySelectorAll('br').length)).toBe(10);
    });

    await test.step("Read the five non-empty text lines from the row's child text nodes.", async () => {
      firstLines = await readListLines(row);

      // expect: The set of lines is exactly the five expected strings.
      expect([...firstLines].sort()).toEqual(SORTED_LIST_LINES);

      // expect: Each line appears exactly once and 'Important Information You're Looking For' appears once.
      expect(new Set(firstLines).size).toBe(5);
      expect(
        firstLines.filter((line) => line === "Important Information You're Looking For"),
      ).toHaveLength(1);
    });

    await test.step('Reload the list page six times and record the ordered line list each time.', async () => {
      const orders: string[][] = [[...firstLines]];
      for (let i = 0; i < 6; i++) {
        await page.reload();
        const lines = await expectListStructure(page);
        orders.push([...lines]);
      }

      // expect: Every load contains all five lines exactly once (same set), in a shuffled order.
      for (const order of orders) {
        expect([...order].sort()).toEqual(SORTED_LIST_LINES);
        expect(new Set(order).size).toBe(5);
      }

      // expect: The order is not identical on every load (observed 'Important Information You're Looking For' at varying positions 0 through 4 across loads).
      const uniqueOrders = new Set(orders.map((order) => order.join('\n')));
      expect(uniqueOrders.size).toBeGreaterThan(1);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/list?mode=random&pixel_shift=100.', async () => {
      await page.goto('/shifting_content/list?mode=random&pixel_shift=100');

      // expect: Heading 'Shifting Content: List' is still visible and the structure remains the same five <br>-separated lines with no ul/li/links; only the line order varies per load.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
      ).toBeVisible();
      await expectListStructure(page);
      for (let i = 0; i < 2; i++) {
        await page.reload();
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
        ).toBeVisible();
        await expectListStructure(page);
      }
    });
  });
});
