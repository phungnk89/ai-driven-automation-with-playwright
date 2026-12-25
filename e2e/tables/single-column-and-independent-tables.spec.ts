// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('Only one column per table is sorted and both tables sort independently', async ({
    page,
  }) => {
    const table1LastName = page.locator('#table1 tbody tr td:nth-child(1)');
    const table1FirstName = page.locator('#table1 tbody tr td:nth-child(2)');
    const table1LastNameHeader = page.locator('#table1 thead th').nth(0);
    const table1FirstNameHeader = page.locator('#table1 thead th').nth(1);

    const table2LastName = page.locator('#table2 tbody tr td:nth-child(1)');
    const table2FirstNameHeader = page.locator('#table2 thead th').nth(1);
    const table2LastNameHeader = page.locator('#table2 thead th').nth(0);

    await test.step('Navigate to /tables and click the `#table1` "Last Name" header.', async () => {
      await page.goto('/tables');
      await table1LastNameHeader.click();

      // expect: `#table1` Last Name column is ["Bach", "Conway", "Doe", "Smith"] and that header class is "header headerSortDown".
      await expect(table1LastName).toHaveText(['Bach', 'Conway', 'Doe', 'Smith']);
      await expect(table1LastNameHeader).toHaveClass('header headerSortDown');

      // expect: All `#table2` headers still have class "header" and `#table2` Last Name column is ["Smith", "Bach", "Doe", "Conway"].
      const table2Headers = page.locator('#table2 thead th');
      for (let i = 0; i < 6; i++) {
        await expect(table2Headers.nth(i)).toHaveClass('header');
      }
      await expect(table2LastName).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);
    });

    await test.step('Click the `#table1` "First Name" header.', async () => {
      await table1FirstNameHeader.click();

      // expect: `#table1` First Name column is ["Frank", "Jason", "John", "Tim"] and Last Name column is ["Bach", "Doe", "Smith", "Conway"].
      await expect(table1FirstName).toHaveText(['Frank', 'Jason', 'John', 'Tim']);
      await expect(table1LastName).toHaveText(['Bach', 'Doe', 'Smith', 'Conway']);

      // expect: `#table1` "First Name" header class is "header headerSortDown".
      await expect(table1FirstNameHeader).toHaveClass('header headerSortDown');

      // expect: `#table1` "Last Name" header class reset to "header" (only one sorted column per table).
      await expect(table1LastNameHeader).toHaveClass('header');
    });

    await test.step('Click the `#table2` "Last Name" header twice (ascending then descending).', async () => {
      await table2LastNameHeader.click();
      await table2LastNameHeader.click();

      // expect: `#table2` Last Name column is ["Smith", "Doe", "Conway", "Bach"].
      await expect(table2LastName).toHaveText(['Smith', 'Doe', 'Conway', 'Bach']);

      // expect: `#table2` "Last Name" header class is "header headerSortUp" and `#table2` "First Name" header class is "header".
      await expect(table2LastNameHeader).toHaveClass('header headerSortUp');
      await expect(table2FirstNameHeader).toHaveClass('header');

      // expect: `#table1` is unaffected: Last Name column is still ["Bach", "Doe", "Smith", "Conway"], "First Name" header class is still "header headerSortDown", and "Last Name" header class is still "header".
      await expect(table1LastName).toHaveText(['Bach', 'Doe', 'Smith', 'Conway']);
      await expect(table1FirstNameHeader).toHaveClass('header headerSortDown');
      await expect(table1LastNameHeader).toHaveClass('header');
    });
  });
});
