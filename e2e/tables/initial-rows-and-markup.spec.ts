// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const expectedRows = [
  ['Smith', 'John', 'jsmith@gmail.com', '$50.00', 'http://www.jsmith.com', 'edit delete'],
  ['Bach', 'Frank', 'fbach@yahoo.com', '$51.00', 'http://www.frank.com', 'edit delete'],
  ['Doe', 'Jason', 'jdoe@hotmail.com', '$100.00', 'http://www.jdoe.com', 'edit delete'],
  ['Conway', 'Tim', 'tconway@earthlink.net', '$50.00', 'http://www.timconway.com', 'edit delete'],
];

async function readRows(page: import('@playwright/test').Page, tableSelector: string) {
  return page
    .locator(`${tableSelector} tbody tr`)
    .evaluateAll((rows) =>
      rows.map((row) =>
        Array.from(row.querySelectorAll('td')).map((td) =>
          (td.textContent ?? '').replace(/\s+/g, ' ').trim(),
        ),
      ),
    );
}

test.describe('Page structure and initial data', () => {
  test('Data rows, markup and action links in both examples', async ({ page }) => {
    await test.step('Navigate to /tables.', async () => {
      await page.goto('/tables');

      // expect: `#table1 tbody tr` count is 4 and `#table2 tbody tr` count is 4.
      await expect(page.locator('#table1 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table2 tbody tr')).toHaveCount(4);
    });

    await test.step('Read all cells of `#table1` in DOM order.', async () => {
      // expect: `#table1` rows are exactly the four initial rows.
      expect(await readRows(page, '#table1')).toEqual(expectedRows);

      // expect: In `#table1` the Email cell of the first row has no nested `<a>` (plain text `jsmith@gmail.com`) and the Web Site cell of the first row has no nested `<a>` (plain text `http://www.jsmith.com`).
      const firstRow = page.locator('#table1 tbody tr').first();
      const emailCell = firstRow.locator('td').nth(2);
      const websiteCell = firstRow.locator('td').nth(4);
      await expect(emailCell).toHaveText('jsmith@gmail.com');
      await expect(emailCell.locator('a')).toHaveCount(0);
      await expect(websiteCell).toHaveText('http://www.jsmith.com');
      await expect(websiteCell.locator('a')).toHaveCount(0);

      // expect: `#table1 tbody tr` rows and `td` cells have no class attributes.
      const table1RowClasses = await page
        .locator('#table1 tbody tr')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(table1RowClasses).toEqual([null, null, null, null]);
      const table1CellClasses = await page
        .locator('#table1 tbody td')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(table1CellClasses.every((c) => c === null)).toBe(true);
      expect(table1CellClasses).toHaveLength(24);

      // expect: Each `#table1` Action cell contains two links, "edit" with `href="#edit"` and "delete" with `href="#delete"`; `#table1` has 8 action links in total.
      const table1ActionCells = page.locator('#table1 tbody td:nth-child(6)');
      await expect(table1ActionCells).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        const links = table1ActionCells.nth(i).locator('a');
        await expect(links).toHaveCount(2);
        await expect(links.nth(0)).toHaveText('edit');
        await expect(links.nth(0)).toHaveAttribute('href', '#edit');
        await expect(links.nth(1)).toHaveText('delete');
        await expect(links.nth(1)).toHaveAttribute('href', '#delete');
      }
      await expect(page.locator('#table1 tbody a')).toHaveCount(8);
    });

    await test.step('Read all cells and classes of `#table2`.', async () => {
      // expect: `#table2` rows contain the same text and same order as `#table1`.
      expect(await readRows(page, '#table2')).toEqual(expectedRows);

      // expect: `#table2 thead th > span` classes are, in order: `last-name`, `first-name`, `email`, `dues`, `web-site`, `action`.
      const headerSpanClasses = await page
        .locator('#table2 thead th > span')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(headerSpanClasses).toEqual([
        'last-name',
        'first-name',
        'email',
        'dues',
        'web-site',
        'action',
      ]);

      // expect: `#table2 tbody tr` row classes are empty and the per-row `td` classes are, in order: `last-name`, `first-name`, `email`, `dues`, `web-site`, `action`.
      const table2RowClasses = await page
        .locator('#table2 tbody tr')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(table2RowClasses).toEqual([null, null, null, null]);
      const table2FirstRowCellClasses = await page
        .locator('#table2 tbody tr')
        .first()
        .locator('td')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(table2FirstRowCellClasses).toEqual([
        'last-name',
        'first-name',
        'email',
        'dues',
        'web-site',
        'action',
      ]);
      const allTable2CellClasses = await page
        .locator('#table2 tbody tr')
        .evaluateAll((rows) =>
          rows.map((row) =>
            Array.from(row.querySelectorAll('td')).map((td) => td.getAttribute('class')),
          ),
        );
      expect(
        allTable2CellClasses.every(
          (row) =>
            JSON.stringify(row) ===
            JSON.stringify(['last-name', 'first-name', 'email', 'dues', 'web-site', 'action']),
        ),
      ).toBe(true);

      // expect: `#table2` Web Site cells are plain text (no links) and each Action cell contains "edit" (`href="#edit"`) and "delete" (`href="#delete"`) links (8 action links in `#table2`, 16 on the page).
      const table2WebsiteCells = page.locator('#table2 tbody td:nth-child(5)');
      await expect(table2WebsiteCells).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(table2WebsiteCells.nth(i).locator('a')).toHaveCount(0);
      }
      const table2ActionCells = page.locator('#table2 tbody td:nth-child(6)');
      for (let i = 0; i < 4; i++) {
        const links = table2ActionCells.nth(i).locator('a');
        await expect(links).toHaveCount(2);
        await expect(links.nth(0)).toHaveText('edit');
        await expect(links.nth(0)).toHaveAttribute('href', '#edit');
        await expect(links.nth(1)).toHaveText('delete');
        await expect(links.nth(1)).toHaveAttribute('href', '#delete');
      }
      await expect(page.locator('#table2 tbody a')).toHaveCount(8);
      await expect(page.locator('table tbody a')).toHaveCount(16);
    });
  });
});
