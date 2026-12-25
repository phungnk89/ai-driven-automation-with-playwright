// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Large table headers and rows', () => {
  test('Table has 50 labelled header cells wrapped deeply', async ({ page }) => {
    let headerCells: import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
      const table = page.locator('#large-table');

      // expect: `#large-table` is visible and is a `<table>`.
      await expect(table).toBeVisible();
      expect(await table.evaluate((element) => element.tagName)).toBe('TABLE');

      // expect: `#large-table` has 51 `<div>` ancestors before `#content` (50 wrappers + `div.example`).
      const divAncestorsBeforeContent = await table.evaluate((element) => {
        let count = 0;
        let node = element.parentElement;
        while (node && node.id !== 'content') {
          if (node.tagName === 'DIV') {
            count++;
          }
          node = node.parentElement;
        }
        return count;
      });
      expect(divAncestorsBeforeContent).toBe(51);
    });

    await test.step('Inspect the table header row.', async () => {
      // expect: `#large-table thead tr` has count 1.
      await expect(page.locator('#large-table thead tr')).toHaveCount(1);

      // expect: `#large-table thead th` has count 50.
      headerCells = page.locator('#large-table thead th');
      await expect(headerCells).toHaveCount(50);

      // expect: Header ids run from `header-1` through `header-50` in DOM order.
      const headerIds = await headerCells.evaluateAll((cells) => cells.map((cell) => cell.id));
      const expectedIds = Array.from({ length: 50 }, (_, index) => `header-${index + 1}`);
      expect(headerIds).toEqual(expectedIds);
    });

    await test.step('Inspect header cell contents.', async () => {
      // expect: Every `th` contains a `span` whose class is `column-1` ... `column-50` matching its column number.
      const headerContents = await headerCells.evaluateAll((cells) =>
        cells.map((cell) => {
          const spans = Array.from(cell.querySelectorAll('span'));
          return {
            spanCount: spans.length,
            className: spans[0]?.className ?? null,
            text: spans[0]?.textContent ?? null,
          };
        }),
      );
      headerContents.forEach((content, index) => {
        const column = index + 1;
        expect(content.spanCount).toBe(1);
        expect(content.className).toBe(`column-${column}`);
        expect(content.text).toBe(String(column));
      });

      // expect: `#header-1` has exact text '1' and `#header-50` has exact text '50'.
      await expect(page.locator('#header-1')).toHaveText('1');
      await expect(page.locator('#header-50')).toHaveText('50');

      // expect: No `th` is empty.
      const headerTexts = await headerCells.allTextContents();
      for (const text of headerTexts) {
        expect(text.trim()).not.toBe('');
      }
    });
  });
});
