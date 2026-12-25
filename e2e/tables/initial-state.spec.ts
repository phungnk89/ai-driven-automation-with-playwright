// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and initial data', () => {
  test('Initial page structure and table headers', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/tables (baseURL + /tables).', async () => {
      await page.goto('/tables');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Data Tables" is visible and the intro paragraph is visible.
      await expect(page.getByRole('heading', { name: 'Data Tables', level: 3 })).toBeVisible();
      await expect(
        page.getByText(
          'Often times when you see a table it contains data which is sortable -- sometimes with actions that can be taken within each row',
        ),
      ).toBeVisible();

      // expect: Heading level 4 "Example 1" with the text "No Class or ID attributes to signify groupings of rows and columns" is visible.
      await expect(page.getByRole('heading', { name: 'Example 1', level: 4 })).toBeVisible();
      await expect(
        page.getByText('No Class or ID attributes to signify groupings of rows and columns'),
      ).toBeVisible();

      // expect: Heading level 4 "Example 2" with the text "Class and ID attributes to signify groupings of rows and columns" is visible.
      await expect(page.getByRole('heading', { name: 'Example 2', level: 4 })).toBeVisible();
      await expect(
        page.getByText('Class and ID attributes to signify groupings of rows and columns'),
      ).toBeVisible();
    });

    await test.step('Inspect the tables that are present.', async () => {
      // expect: Exactly 2 tables exist on the page: `table#table1` and `table#table2`.
      await expect(page.locator('table')).toHaveCount(2);
      await expect(page.locator('table#table1')).toHaveCount(1);
      await expect(page.locator('table#table2')).toHaveCount(1);

      // expect: Both tables have class `tablesorter`.
      await expect(page.locator('table#table1')).toHaveClass('tablesorter');
      await expect(page.locator('table#table2')).toHaveClass('tablesorter');

      // expect: Each table has 6 header cells (`thead th`) and 4 body rows (`tbody tr`).
      for (const id of ['#table1', '#table2']) {
        await expect(page.locator(`${id} thead th`)).toHaveCount(6);
        await expect(page.locator(`${id} tbody tr`)).toHaveCount(4);
      }

      // expect: Header texts for `#table1` are exactly ["Last Name", "First Name", "Email", "Due", "Web Site", "Action"].
      const expectedHeaders = ['Last Name', 'First Name', 'Email', 'Due', 'Web Site', 'Action'];
      await expect(page.locator('#table1 thead th')).toHaveText(expectedHeaders, {
        useInnerText: true,
      });

      // expect: Header texts for `#table2` are exactly ["Last Name", "First Name", "Email", "Due", "Web Site", "Action"].
      await expect(page.locator('#table2 thead th')).toHaveText(expectedHeaders, {
        useInnerText: true,
      });

      // expect: Every `th` in both tables has class exactly "header" (no `headerSortDown` or `headerSortUp`).
      for (const id of ['#table1', '#table2']) {
        const classes = await page
          .locator(`${id} thead th`)
          .evaluateAll((els) => els.map((el) => el.getAttribute('class')));
        expect(classes).toEqual(['header', 'header', 'header', 'header', 'header', 'header']);
      }
    });

    await test.step('Check for pagination or row-count controls.', async () => {
      // expect: No pagination links/buttons are present and both tables show all 4 rows.
      await expect(page.locator('.pagination, .pager, [aria-label="Pagination"]')).toHaveCount(0);
      await expect(page.locator('#table1 tbody tr')).toHaveCount(4);
      await expect(page.locator('#table2 tbody tr')).toHaveCount(4);
    });
  });
});
