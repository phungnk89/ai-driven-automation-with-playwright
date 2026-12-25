// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('Due sorts numerically with equal values kept in original order', async ({ page }) => {
    const dueColumn = page.locator('#table1 tbody tr td:nth-child(4)');
    const lastNameColumn = page.locator('#table1 tbody tr td:nth-child(1)');
    const dueHeader = page.locator('#table1 thead th').nth(3);

    await test.step('Navigate to /tables and click the `#table1` "Due" header.', async () => {
      await page.goto('/tables');
      await dueHeader.click();

      // expect: Due column becomes ["$50.00", "$50.00", "$51.00", "$100.00"] (numeric ordering: $100.00 sorts after $51.00, not as text).
      await expect(dueColumn).toHaveText(['$50.00', '$50.00', '$51.00', '$100.00']);

      // expect: Corresponding Last Name column is ["Smith", "Conway", "Bach", "Doe"] ($50.00 tie keeps Smith before Conway, matching original order).
      await expect(lastNameColumn).toHaveText(['Smith', 'Conway', 'Bach', 'Doe']);

      // expect: "Due" header class is "header headerSortDown".
      await expect(dueHeader).toHaveClass('header headerSortDown');
    });

    await test.step('Click the "Due" header again.', async () => {
      await dueHeader.click();

      // expect: Due column becomes ["$100.00", "$51.00", "$50.00", "$50.00"].
      await expect(dueColumn).toHaveText(['$100.00', '$51.00', '$50.00', '$50.00']);

      // expect: Corresponding Last Name column is ["Doe", "Bach", "Smith", "Conway"] (the equal $50.00 rows keep Smith before Conway).
      await expect(lastNameColumn).toHaveText(['Doe', 'Bach', 'Smith', 'Conway']);

      // expect: "Due" header class is "header headerSortUp".
      await expect(dueHeader).toHaveClass('header headerSortUp');
    });
  });
});
