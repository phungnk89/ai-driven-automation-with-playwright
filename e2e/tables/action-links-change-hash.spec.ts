// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Action links and non-sorting interactions', () => {
  test('Edit and delete links only change the URL hash and keep all rows', async ({ page }) => {
    await test.step('Navigate to /tables and click the "edit" link in the first row (Smith) of `#table1`.', async () => {
      await page.goto('/tables');
      await page.locator('#table1 tbody tr').first().locator('a[href="#edit"]').click();

      // expect: URL becomes https://the-internet.herokuapp.com/tables#edit.
      await expect(page).toHaveURL('/tables#edit');

      // expect: Heading level 3 "Data Tables" is still visible (no navigation away).
      await expect(page.getByRole('heading', { name: 'Data Tables', level: 3 })).toBeVisible();

      // expect: `#table1` still has 4 rows and the Last Name column is still ["Smith", "Bach", "Doe", "Conway"].
      await expect(page.locator('#table1 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Smith',
        'Bach',
        'Doe',
        'Conway',
      ]);
    });

    await test.step('Click the "delete" link in the second row (Bach) of `#table1`.', async () => {
      await page.locator('#table1 tbody tr').nth(1).locator('a[href="#delete"]').click();

      // expect: URL becomes https://the-internet.herokuapp.com/tables#delete.
      await expect(page).toHaveURL('/tables#delete');

      // expect: `#table1` still has 4 rows and the Last Name column is still ["Smith", "Bach", "Doe", "Conway"].
      await expect(page.locator('#table1 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Smith',
        'Bach',
        'Doe',
        'Conway',
      ]);

      // expect: `#table2` still has 4 rows with Last Name ["Smith", "Bach", "Doe", "Conway"].
      await expect(page.locator('#table2 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table2 tbody tr td:nth-child(1)')).toHaveText([
        'Smith',
        'Bach',
        'Doe',
        'Conway',
      ]);

      // expect: `#table1` still has 8 action links.
      await expect(page.locator('#table1 tbody a')).toHaveCount(8);
    });

    await test.step('Sort `#table1` by Last Name ascending, then click the "delete" link in the first row (now Bach).', async () => {
      await page.locator('#table1 thead th').nth(0).click();
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Bach',
        'Conway',
        'Doe',
        'Smith',
      ]);
      await page.locator('#table1 tbody tr').first().locator('a[href="#delete"]').click();

      // expect: URL hash becomes `#delete` (`/tables#delete`).
      await expect(page).toHaveURL('/tables#delete');

      // expect: The sorted order is preserved: `#table1` Last Name column is still ["Bach", "Conway", "Doe", "Smith"] with 4 rows.
      await expect(page.locator('#table1 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Bach',
        'Conway',
        'Doe',
        'Smith',
      ]);
    });

    await test.step('Click the "edit" link in the first row of `#table2`.', async () => {
      await page.locator('#table2 tbody tr').first().locator('a[href="#edit"]').click();

      // expect: URL hash becomes `#edit`; `#table2` still has 4 rows and its cells are unchanged.
      await expect(page).toHaveURL('/tables#edit');
      await expect(page.locator('#table2 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table2 tbody tr td:nth-child(1)')).toHaveText([
        'Smith',
        'Bach',
        'Doe',
        'Conway',
      ]);
    });
  });
});
