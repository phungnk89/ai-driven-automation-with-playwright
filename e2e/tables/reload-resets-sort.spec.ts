// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('Reloading restores the initial order and header classes', async ({ page }) => {
    await test.step('Navigate to /tables, click the `#table1` "Last Name" header, and click the `#table2` "First Name" header.', async () => {
      await page.goto('/tables');
      await page.locator('#table1 thead th').nth(0).click();
      await page.locator('#table2 thead th').nth(1).click();

      // expect: `#table1` Last Name column is ["Bach", "Conway", "Doe", "Smith"].
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Bach',
        'Conway',
        'Doe',
        'Smith',
      ]);

      // expect: `#table2` First Name column is ["Frank", "Jason", "John", "Tim"].
      await expect(page.locator('#table2 tbody tr td:nth-child(2)')).toHaveText([
        'Frank',
        'Jason',
        'John',
        'Tim',
      ]);

      // expect: `#table1` "Last Name" header class is "header headerSortDown" and `#table2` "First Name" header class is "header headerSortDown".
      await expect(page.locator('#table1 thead th').nth(0)).toHaveClass('header headerSortDown');
      await expect(page.locator('#table2 thead th').nth(1)).toHaveClass('header headerSortDown');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: `#table1` Last Name column is back to ["Smith", "Bach", "Doe", "Conway"].
      await expect(page.locator('#table1 tbody tr td:nth-child(1)')).toHaveText([
        'Smith',
        'Bach',
        'Doe',
        'Conway',
      ]);

      // expect: `#table2` First Name column is back to ["John", "Frank", "Jason", "Tim"].
      await expect(page.locator('#table2 tbody tr td:nth-child(2)')).toHaveText([
        'John',
        'Frank',
        'Jason',
        'Tim',
      ]);

      // expect: All 12 header cells (`#table1` and `#table2`) have class exactly "header".
      await expect(page.locator('table.tablesorter thead th')).toHaveCount(12);
      const classes = await page
        .locator('table.tablesorter thead th')
        .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(classes).toEqual(Array(12).fill('header'));
    });
  });
});
