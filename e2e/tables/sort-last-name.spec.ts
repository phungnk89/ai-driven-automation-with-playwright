// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('Last Name sorts ascending, descending and toggles on repeated clicks', async ({ page }) => {
    const lastNames = page.locator('#table1 tbody tr td:nth-child(1)');
    const lastNameHeader = page.locator('#table1 thead th').nth(0);

    await test.step('Navigate to /tables and read the initial Last Name column of `#table1`.', async () => {
      await page.goto('/tables');

      // expect: Last Name column is ["Smith", "Bach", "Doe", "Conway"].
      await expect(lastNames).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);

      // expect: Last Name header has class "header".
      await expect(lastNameHeader).toHaveClass('header');
    });

    await test.step('Click the `#table1` "Last Name" header once.', async () => {
      await lastNameHeader.click();

      // expect: Last Name column becomes ["Bach", "Conway", "Doe", "Smith"].
      await expect(lastNames).toHaveText(['Bach', 'Conway', 'Doe', 'Smith']);

      // expect: Last Name header class becomes "header headerSortDown".
      await expect(lastNameHeader).toHaveClass('header headerSortDown');

      // expect: The last row now contains Smith | John | jsmith@gmail.com | $50.00 | http://www.jsmith.com | edit delete (whole rows move together).
      const lastRowCells = page.locator('#table1 tbody tr').last().locator('td');
      const lastRowTexts = await lastRowCells.evaluateAll((cells) =>
        cells.map((cell) => (cell.textContent ?? '').trim()),
      );
      expect(lastRowTexts.slice(0, 5)).toEqual([
        'Smith',
        'John',
        'jsmith@gmail.com',
        '$50.00',
        'http://www.jsmith.com',
      ]);
      expect(lastRowTexts[5]?.replace(/\s+/g, ' ').trim()).toBe('edit delete');
    });

    await test.step('Click the "Last Name" header a second time.', async () => {
      await lastNameHeader.click();

      // expect: Last Name column becomes ["Smith", "Doe", "Conway", "Bach"].
      await expect(lastNames).toHaveText(['Smith', 'Doe', 'Conway', 'Bach']);

      // expect: Last Name header class becomes "header headerSortUp".
      await expect(lastNameHeader).toHaveClass('header headerSortUp');
    });

    await test.step('Click the "Last Name" header a third time and then a fourth time.', async () => {
      await lastNameHeader.click();

      // expect: Third click sorts ascending again: ["Bach", "Conway", "Doe", "Smith"] with class "header headerSortDown".
      await expect(lastNames).toHaveText(['Bach', 'Conway', 'Doe', 'Smith']);
      await expect(lastNameHeader).toHaveClass('header headerSortDown');

      await lastNameHeader.click();

      // expect: Fourth click sorts descending again: ["Smith", "Doe", "Conway", "Bach"] with class "header headerSortUp".
      await expect(lastNames).toHaveText(['Smith', 'Doe', 'Conway', 'Bach']);
      await expect(lastNameHeader).toHaveClass('header headerSortUp');

      // expect: All other `#table1` headers keep class "header" throughout.
      const otherHeaders = page.locator('#table1 thead th').filter({ hasNotText: 'Last Name' });
      await expect(otherHeaders).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        await expect(otherHeaders.nth(i)).toHaveClass('header');
      }
    });
  });
});
