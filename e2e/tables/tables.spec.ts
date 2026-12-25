// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From action-links-change-hash.spec.ts
test.describe('action-links-change-hash', () => {
  test.describe('Action links and non-sorting interactions', () => {
    test('@regression Edit and delete links only change the URL hash and keep all rows', async ({
      page,
    }) => {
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
});

// From initial-rows-and-markup.spec.ts
test.describe('initial-rows-and-markup', () => {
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
    test('@regression Data rows, markup and action links in both examples', async ({ page }) => {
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page structure and initial data', () => {
    test('@regression Initial page structure and table headers', async ({ page }) => {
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
});

// From non-header-clicks-do-not-sort.spec.ts
test.describe('non-header-clicks-do-not-sort', () => {
  test.describe('Action links and non-sorting interactions', () => {
    test('@regression Clicking table cells or example headings does not sort', async ({ page }) => {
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
        const classes = await headers.evaluateAll((els) =>
          els.map((el) => el.getAttribute('class')),
        );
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
});

// From reload-resets-sort.spec.ts
test.describe('reload-resets-sort', () => {
  test.describe('Column sorting', () => {
    test('@regression Reloading restores the initial order and header classes', async ({
      page,
    }) => {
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
});

// From single-column-and-independent-tables.spec.ts
test.describe('single-column-and-independent-tables', () => {
  test.describe('Column sorting', () => {
    test('@regression Only one column per table is sorted and both tables sort independently', async ({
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
});

// From sort-due-numeric.spec.ts
test.describe('sort-due-numeric', () => {
  test.describe('Column sorting', () => {
    test('@regression Due sorts numerically with equal values kept in original order', async ({
      page,
    }) => {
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
});

// From sort-first-name-and-email.spec.ts
test.describe('sort-first-name-and-email', () => {
  test.describe('Column sorting', () => {
    test('@regression First Name and Email sort alphabetically', async ({ page }) => {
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
});

// From sort-last-name.spec.ts
test.describe('sort-last-name', () => {
  test.describe('Column sorting', () => {
    test('@regression Last Name sorts ascending, descending and toggles on repeated clicks', async ({
      page,
    }) => {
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
});

// From sort-website-and-action.spec.ts
test.describe('sort-website-and-action', () => {
  test.describe('Column sorting', () => {
    test('@regression Web Site sorts alphabetically; Action column does not reorder rows', async ({
      page,
    }) => {
      const websiteColumn = page.locator('#table1 tbody tr td:nth-child(5)');
      const lastNameColumn = page.locator('#table1 tbody tr td:nth-child(1)');
      const actionColumn = page.locator('#table1 tbody tr td:nth-child(6)');
      const websiteHeader = page.locator('#table1 thead th').nth(4);
      const actionHeader = page.locator('#table1 thead th').nth(5);

      await test.step('Navigate to /tables and click the `#table1` "Web Site" header.', async () => {
        await page.goto('/tables');
        await websiteHeader.click();

        // expect: Web Site column becomes ["http://www.frank.com", "http://www.jdoe.com", "http://www.jsmith.com", "http://www.timconway.com"].
        await expect(websiteColumn).toHaveText([
          'http://www.frank.com',
          'http://www.jdoe.com',
          'http://www.jsmith.com',
          'http://www.timconway.com',
        ]);

        // expect: Corresponding Last Name column is ["Bach", "Doe", "Smith", "Conway"].
        await expect(lastNameColumn).toHaveText(['Bach', 'Doe', 'Smith', 'Conway']);

        // expect: "Web Site" header class is "header headerSortDown".
        await expect(websiteHeader).toHaveClass('header headerSortDown');
      });

      await test.step('Click the "Web Site" header again.', async () => {
        await websiteHeader.click();

        // expect: Web Site column becomes ["http://www.timconway.com", "http://www.jsmith.com", "http://www.jdoe.com", "http://www.frank.com"].
        await expect(websiteColumn).toHaveText([
          'http://www.timconway.com',
          'http://www.jsmith.com',
          'http://www.jdoe.com',
          'http://www.frank.com',
        ]);

        // expect: Corresponding Last Name column is ["Conway", "Smith", "Doe", "Bach"].
        await expect(lastNameColumn).toHaveText(['Conway', 'Smith', 'Doe', 'Bach']);

        // expect: "Web Site" header class is "header headerSortUp".
        await expect(websiteHeader).toHaveClass('header headerSortUp');
      });

      await test.step('Click the `#table1` "Action" header.', async () => {
        await actionHeader.click();

        // expect: "Action" header class is "header headerSortDown" and the "Web Site" header class reset to "header".
        await expect(actionHeader).toHaveClass('header headerSortDown');
        await expect(websiteHeader).toHaveClass('header');

        // expect: All 4 Action cells still read "edit delete".
        const actionTexts = await actionColumn.evaluateAll((cells) =>
          cells.map((cell) => (cell.textContent ?? '').replace(/\s+/g, ' ').trim()),
        );
        expect(actionTexts).toEqual(['edit delete', 'edit delete', 'edit delete', 'edit delete']);

        // expect: Last Name column remains in the initial order ["Smith", "Bach", "Doe", "Conway"] (row order unchanged).
        await expect(lastNameColumn).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);

        // expect: `#table1` still has 8 action links with hrefs `#edit`/`#delete`.
        await expect(page.locator('#table1 tbody a')).toHaveCount(8);
        const hrefs = await page
          .locator('#table1 tbody a')
          .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
        expect(hrefs).toEqual([
          '#edit',
          '#delete',
          '#edit',
          '#delete',
          '#edit',
          '#delete',
          '#edit',
          '#delete',
        ]);
      });

      await test.step('Click the "Action" header again.', async () => {
        await actionHeader.click();

        // expect: "Action" header class is "header headerSortUp".
        await expect(actionHeader).toHaveClass('header headerSortUp');

        // expect: Last Name column is still ["Smith", "Bach", "Doe", "Conway"] and all Action cells read "edit delete".
        await expect(lastNameColumn).toHaveText(['Smith', 'Bach', 'Doe', 'Conway']);
        const actionTextsAfter = await actionColumn.evaluateAll((cells) =>
          cells.map((cell) => (cell.textContent ?? '').replace(/\s+/g, ' ').trim()),
        );
        expect(actionTextsAfter).toEqual([
          'edit delete',
          'edit delete',
          'edit delete',
          'edit delete',
        ]);
      });
    });
  });
});
