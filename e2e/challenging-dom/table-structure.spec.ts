// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const HEADERS = ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet', 'Diceret', 'Action'];
const CELL_PREFIXES = ['Iuvaret', 'Apeirian', 'Adipisci', 'Definiebas', 'Consequuntur', 'Phaedrum'];

test.describe('Page Structure and Dynamically Generated Values', () => {
  test('Table has seven fixed headers and ten deterministic rows with edit/delete links', async ({
    page,
  }) => {
    await test.step("Navigate to https://the-internet.herokuapp.com/challenging_dom and read the table's header cells.", async () => {
      await page.goto('/challenging_dom');
      const headers = page.locator('table thead th');

      // expect: The header row has exactly seven columnheader cells with texts 'Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet', 'Diceret', 'Action' in that order.
      await expect(headers).toHaveCount(7);
      await expect(headers).toHaveText(HEADERS);
    });

    await test.step('Inspect every body row of the table.', async () => {
      const rows = page.locator('table tbody tr');

      // expect: The table body has exactly 10 rows (indices 0 through 9).
      await expect(rows).toHaveCount(10);

      // expect: Row i (for each i in 0..9) has the deterministic cell texts followed by an Action cell containing link 'edit' with href '#edit' and link 'delete' with href '#delete'.
      for (let i = 0; i < 10; i += 1) {
        const cells = rows.nth(i).locator('td');
        await expect(cells).toHaveCount(7);
        for (let c = 0; c < CELL_PREFIXES.length; c += 1) {
          await expect(cells.nth(c)).toHaveText(`${CELL_PREFIXES[c]}${i}`);
        }
        const actionCell = cells.nth(6);
        const edit = actionCell.locator('a[href="#edit"]');
        const del = actionCell.locator('a[href="#delete"]');
        await expect(edit).toHaveText('edit');
        await expect(del).toHaveText('delete');
      }

      // expect: Row 0 reads 'Iuvaret0, Apeirian0, Adipisci0, Definiebas0, Consequuntur0, Phaedrum0, edit, delete' and row 9 reads 'Iuvaret9, Apeirian9, Adipisci9, Definiebas9, Consequuntur9, Phaedrum9, edit, delete'.
      await expect(rows.nth(0)).toHaveText(
        'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete',
      );
      await expect(rows.nth(9)).toHaveText(
        'Iuvaret9 Apeirian9 Adipisci9 Definiebas9 Consequuntur9 Phaedrum9 edit delete',
      );

      // expect: There are exactly 10 edit links and 10 delete links in the table body.
      await expect(page.locator('table tbody a[href="#edit"]')).toHaveCount(10);
      await expect(page.locator('table tbody a[href="#delete"]')).toHaveCount(10);
    });
  });
});
