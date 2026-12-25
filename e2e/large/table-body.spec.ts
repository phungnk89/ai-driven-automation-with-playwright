// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Large table headers and rows', () => {
  test('Table body contains 50 rows and 2500 numbered cells', async ({ page }) => {
    let bodyRows: import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
      bodyRows = page.locator('#large-table tbody tr');

      // expect: `#large-table tbody tr` has count 50.
      await expect(bodyRows).toHaveCount(50);

      // expect: `#large-table tbody td` has count 2500.
      await expect(page.locator('#large-table tbody td')).toHaveCount(2500);

      // expect: `#large-table tr` total is 51 (1 header + 50 body rows).
      await expect(page.locator('#large-table tr')).toHaveCount(51);
    });

    await test.step('Inspect row classes and dimensions.', async () => {
      // expect: Body rows have classes `row-1` through `row-50` in order, and no body row has an id.
      const rowInfo = await bodyRows.evaluateAll((rows) =>
        rows.map((row) => ({
          id: row.getAttribute('id'),
          className: row.className,
          cellCount: row.children.length,
          cellClasses: Array.from(row.children).map((cell) => cell.className),
          cellTexts: Array.from(row.children).map((cell) => cell.textContent ?? ''),
          cellIds: Array.from(row.children).map((cell) => cell.getAttribute('id')),
        })),
      );
      expect(rowInfo).toHaveLength(50);
      rowInfo.forEach((row, rowIndex) => {
        const rowNumber = rowIndex + 1;
        expect(row.id).toBeNull();
        expect(row.className).toBe(`row-${rowNumber}`);
        expect(row.cellCount).toBe(50);
        expect(row.cellClasses).toEqual(
          Array.from({ length: 50 }, (_, colIndex) => `column-${colIndex + 1}`),
        );
        expect(row.cellTexts).toEqual(
          Array.from({ length: 50 }, (_, colIndex) => `${rowNumber}.${colIndex + 1}`),
        );
        expect(row.cellIds.every((id) => id === null)).toBe(true);
      });
    });

    await test.step('Inspect cell text.', async () => {
      // expect: Row `row-1` cells read '1.1' through '1.50'; `tr.row-1 td.column-1` has exact text '1.1' and `tr.row-1 td.column-50` has exact text '1.50'.
      await expect(page.locator('#large-table tr.row-1 td')).toHaveText(
        Array.from({ length: 50 }, (_, index) => `1.${index + 1}`),
      );
      await expect(page.locator('#large-table tr.row-1 td.column-1')).toHaveText('1.1');
      await expect(page.locator('#large-table tr.row-1 td.column-50')).toHaveText('1.50');

      // expect: Row `row-25` cell `td.column-25` has exact text '25.25'.
      await expect(page.locator('#large-table tr.row-25 td.column-25')).toHaveText('25.25');

      // expect: Row `row-50` cells read '50.1' through '50.50'; `tr.row-50 td.column-50` has exact text '50.50'.
      await expect(page.locator('#large-table tr.row-50 td')).toHaveText(
        Array.from({ length: 50 }, (_, index) => `50.${index + 1}`),
      );
      await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');

      // expect: No `tbody td` has empty text, and no `td` has an id.
      const cellChecks = await page.locator('#large-table tbody td').evaluateAll((cells) =>
        cells.map((cell) => ({
          text: cell.textContent ?? '',
          id: cell.getAttribute('id'),
        })),
      );
      expect(cellChecks).toHaveLength(2500);
      expect(cellChecks.every((cell) => cell.text.trim() !== '')).toBe(true);
      expect(cellChecks.every((cell) => cell.id === null)).toBe(true);
    });
  });
});
