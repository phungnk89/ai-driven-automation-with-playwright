// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('First Name and Email sort alphabetically', async ({ page }) => {
    const firstNameColumn = page.locator('#table1 tbody tr td:nth-child(2)');
    const lastNameColumn = page.locator('#table1 tbody tr td:nth-child(1)');
    const emailColumn = page.locator('#table1 tbody tr td:nth-child(3)');
    const headers = page.locator('#table1 thead th');
    const firstNameHeader = headers.nth(1);
    const emailHeader = headers.nth(2);

    await test.step('Navigate to /tables and click the `#table1` "First Name" header.', async () => {
      await page.goto('/tables');
      await firstNameHeader.click();

      // expect: First Name column becomes ["Frank", "Jason", "John", "Tim"].
      await expect(firstNameColumn).toHaveText(['Frank', 'Jason', 'John', 'Tim']);

      // expect: Last Name column is reordered to ["Bach", "Doe", "Smith", "Conway"].
      await expect(lastNameColumn).toHaveText(['Bach', 'Doe', 'Smith', 'Conway']);

      // expect: "First Name" header class is "header headerSortDown".
      await expect(firstNameHeader).toHaveClass('header headerSortDown');
    });

    await test.step('Click the "First Name" header again.', async () => {
      await firstNameHeader.click();

      // expect: First Name column becomes ["Tim", "John", "Jason", "Frank"] (Last Name column ["Conway", "Smith", "Doe", "Bach"]).
      await expect(firstNameColumn).toHaveText(['Tim', 'John', 'Jason', 'Frank']);
      await expect(lastNameColumn).toHaveText(['Conway', 'Smith', 'Doe', 'Bach']);

      // expect: "First Name" header class is "header headerSortUp".
      await expect(firstNameHeader).toHaveClass('header headerSortUp');
    });

    await test.step('Click the `#table1` "Email" header.', async () => {
      await emailHeader.click();

      // expect: Email column becomes ["fbach@yahoo.com", "jdoe@hotmail.com", "jsmith@gmail.com", "tconway@earthlink.net"].
      await expect(emailColumn).toHaveText([
        'fbach@yahoo.com',
        'jdoe@hotmail.com',
        'jsmith@gmail.com',
        'tconway@earthlink.net',
      ]);

      // expect: "Email" header class is "header headerSortDown".
      await expect(emailHeader).toHaveClass('header headerSortDown');

      // expect: "First Name" header class reset to "header".
      await expect(firstNameHeader).toHaveClass('header');
    });

    await test.step('Click the "Email" header again.', async () => {
      await emailHeader.click();

      // expect: Email column becomes ["tconway@earthlink.net", "jsmith@gmail.com", "jdoe@hotmail.com", "fbach@yahoo.com"].
      await expect(emailColumn).toHaveText([
        'tconway@earthlink.net',
        'jsmith@gmail.com',
        'jdoe@hotmail.com',
        'fbach@yahoo.com',
      ]);

      // expect: "Email" header class is "header headerSortUp".
      await expect(emailHeader).toHaveClass('header headerSortUp');
    });
  });
});
