// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Action links and non-sorting interactions', () => {
  test('Clicking table cells or example headings does not sort', async ({ page }) => {
    const lastNameColumn = page.locator('#table1 tbody tr td:nth-child(1)');
    const headers = page.locator('#table1 thead th');

    await test.step('Navigate to /tables.', async () => {
      await page.goto('/tables');

      // expect: `#table1` Last Name column is ["Smith", "Bach", "Doe", "Conway"] and all headers have class "header".
      await expect(lastNameColumn).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);
      for (let i = 0; i < 6; i++) {
        await expect(headers.nth(i)).toHaveClass('header');
      }
    });

    await test.step('Click the data cell containing "Smith" (first row, first column of `#table1`), then click the data cell containing "$...', async () => {
      await page.locator('#table1 tbody tr').nth(0).locator('td').nth(0).click();
      await page.locator('#table1 tbody tr').nth(2).locator('td').nth(3).click();

      // expect: `#table1` row order is unchanged: Last Name column is ["Smith", "Bach", "Doe", "Conway"].
      await expect(lastNameColumn).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);

      // expect: All `#table1` headers still have class exactly "header".
      const classes = await headers.evaluateAll((els) => els.map((el) => el.getAttribute('class')));
      expect(classes).toEqual(['header', 'header', 'header', 'header', 'header', 'header']);
    });

    await test.step('Click the heading "Example 1" and click the paragraph text above `#table1`.', async () => {
      await page.getByRole('heading', { name: 'Example 1', level: 4 }).click();
      await page
        .getByText('No Class or ID attributes to signify groupings of rows and columns')
        .click();

      // expect: `#table1` row order remains ["Smith", "Bach", "Doe", "Conway"] and all headers still have class "header".
      await expect(lastNameColumn).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);
      const classesAfter = await headers.evaluateAll((els) =>
        els.map((el) => el.getAttribute('class')),
      );
      expect(classesAfter).toEqual(['header', 'header', 'header', 'header', 'header', 'header']);
    });
  });
});
