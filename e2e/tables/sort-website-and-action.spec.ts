// spec: specs/tables.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Column sorting', () => {
  test('Web Site sorts alphabetically; Action column does not reorder rows', async ({ page }) => {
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
