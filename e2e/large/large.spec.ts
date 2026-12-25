// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From initial-structure.spec.ts
test.describe('initial-structure', () => {
  test.describe('Page structure and deep nesting', () => {
    test('@regression Initial page structure and headings', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/large.', async () => {
        await page.goto('/large');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Large & Deep DOM' is visible.
        await expect(
          page.getByRole('heading', { name: 'Large & Deep DOM', level: 3 }),
        ).toBeVisible();

        // expect: Heading level 4 'No Siblings', 'Siblings' and 'Table' are all visible in that order.
        const headings = page.locator('h4');
        await expect(headings).toHaveCount(3);
        await expect(headings).toHaveText(['No Siblings', 'Siblings', 'Table']);
        for (let i = 0; i < 3; i++) {
          await expect(headings.nth(i)).toBeVisible();
        }

        // expect: The explanatory paragraph mentioning '50 levels deep' is visible.
        const paragraph = page.locator('p', { hasText: '50 levels deep' });
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText('nested 50 levels deep');
      });

      await test.step('Inspect the footer and header links.', async () => {
        // expect: 'Skip to content' link targets '#content'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Home link points to '/'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');

        // expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are present.
        const elementalLink = page.getByRole('link', { name: 'Elemental Selenium' });
        const sauceLink = page.getByRole('link', { name: 'Sauce Labs' });
        await expect(elementalLink).toBeVisible();
        await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(sauceLink).toBeVisible();
        await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
      });

      await test.step("Count the three main sections' anchor elements.", async () => {
        // expect: `#no-siblings`, `#siblings` and `#large-table` each exist once.
        await expect(page.locator('#no-siblings')).toHaveCount(1);
        await expect(page.locator('#siblings')).toHaveCount(1);
        await expect(page.locator('#large-table')).toHaveCount(1);
      });
    });
  });
});

// From no-siblings-depth.spec.ts
test.describe('no-siblings-depth', () => {
  test.describe('Page structure and deep nesting', () => {
    test('@regression No Siblings is nested 50 div levels deep under its parent', async ({
      page,
    }) => {
      let noSiblings: import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
        noSiblings = page.locator('#no-siblings');

        // expect: `#no-siblings` is visible and has exact text 'No siblings'.
        await expect(noSiblings).toBeVisible();
        await expect(noSiblings).toHaveText('No siblings');
      });

      await test.step('Evaluate the ancestor chain of `#no-siblings` up to `#content`.', async () => {
        const ancestry = await noSiblings.evaluate((element) => {
          const parent = element.parentElement!;
          let wrapperCount = 0;
          let node: Element | null = parent;
          while (node && !node.matches('div.parent')) {
            if (node.tagName === 'DIV') {
              wrapperCount++;
            }
            node = node.parentElement;
          }
          const parentOfParent = node;
          let divAncestors = 0;
          let ancestor: Element | null = parent;
          while (ancestor && ancestor.id !== 'content') {
            if (ancestor.tagName === 'DIV') {
              divAncestors++;
            }
            ancestor = ancestor.parentElement;
          }
          return {
            immediateParentTag: parent.tagName,
            reachedDivParent: parentOfParent?.matches('div.parent') ?? false,
            parentOfDivParentIsExample:
              parentOfParent?.parentElement?.matches('div.example') ?? false,
            wrapperCount,
            divAncestorsBeforeContent: divAncestors,
          };
        });

        // expect: The immediate parent is `div.parent`, whose parent is `div.example`.
        // The live DOM wraps #no-siblings in 50 divs inside div.parent, whose parent is div.example.
        expect(ancestry.immediateParentTag).toBe('DIV');
        expect(ancestry.reachedDivParent).toBe(true);
        expect(ancestry.parentOfDivParentIsExample).toBe(true);

        // expect: Between `#no-siblings` and `div.parent` there are exactly 50 wrapper `<div>` elements.
        expect(ancestry.wrapperCount).toBe(50);

        // expect: There are 52 `<div>` ancestors before `#content` (50 wrappers + `div.parent` + `div.example`).
        expect(ancestry.divAncestorsBeforeContent).toBe(52);

        // expect: There is only one element with text 'No siblings' (strict locator `getByText('No siblings, { exact: true })` resolves to a single node).
        await expect(page.getByText('No siblings', { exact: true })).toHaveCount(1);
      });
    });
  });
});

// From reload-stability.spec.ts
test.describe('reload-stability', () => {
  test.describe('Stability and reload', () => {
    test('@regression Reload preserves all deep DOM counts consistently', async ({ page }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (dialog) => {
        dialogs.push(dialog.message());
        await dialog.dismiss();
      });

      await test.step('Navigate to /large and record counts.', async () => {
        await page.goto('/large');

        // expect: `#no-siblings` has text 'No siblings'.
        await expect(page.locator('#no-siblings')).toHaveText('No siblings');

        // expect: `[id^="sibling-"]` count is 150.
        await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);

        // expect: `#large-table tbody tr` count is 50 and `#large-table tbody td` count is 2500.
        await expect(page.locator('#large-table tbody tr')).toHaveCount(50);
        await expect(page.locator('#large-table tbody td')).toHaveCount(2500);
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: All three section headings remain visible.
        await expect(
          page.getByRole('heading', { name: 'No Siblings', level: 4, exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Siblings', level: 4, exact: true }),
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Table', level: 4, exact: true }),
        ).toBeVisible();

        // expect: `[id^="sibling-"]` count is still 150 and `[id="sibling-50.3"]` is still visible.
        await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);
        const deepest = page.locator('[id="sibling-50.3"]');
        await expect(deepest).toBeAttached();
        await expect(deepest).toHaveCSS('display', 'block');
        await expect(deepest).toHaveCSS('visibility', 'visible');

        // expect: `#large-table thead th` count is still 50, `tbody tr` count is 50 and `tbody td` count is 2500.
        await expect(page.locator('#large-table thead th')).toHaveCount(50);
        await expect(page.locator('#large-table tbody tr')).toHaveCount(50);
        await expect(page.locator('#large-table tbody td')).toHaveCount(2500);

        // expect: `tr.row-50 td.column-50` still has exact text '50.50'.
        await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');
      });

      await test.step('Confirm the page remains interactive after reload.', async () => {
        const firstSibling = page.locator('[id="sibling-1.1"]');

        // expect: `#sibling-1.1` can be scrolled into view and is visible.
        await firstSibling.scrollIntoViewIfNeeded();
        await expect(firstSibling).toBeVisible();

        // expect: No alert or navigation away from /large occurred.
        expect(dialogs).toEqual([]);
        await expect(page).toHaveURL('/large');
      });
    });
  });
});

// From siblings-boundaries.spec.ts
test.describe('siblings-boundaries', () => {
  test.describe('Siblings section', () => {
    test('@regression Out-of-range sibling lookups match nothing', async ({ page }) => {
      let deepest: import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');

        // expect: `[id="sibling-50.3"]` is visible.
        // Live layout: deepest .3 element has zero width, so assert it is attached, rendered and has visible text.
        deepest = page.locator('[id="sibling-50.3"]');
        await expect(deepest).toBeAttached();
        await expect(deepest).toHaveCSS('display', 'block');
        await expect(deepest).toHaveCSS('visibility', 'visible');
        await expect(deepest).toHaveText('50.3');
      });

      await test.step('Check sibling ids outside the generated range.', async () => {
        // expect: `[id="sibling-0.1"]` has count 0.
        await expect(page.locator('[id="sibling-0.1"]')).toHaveCount(0);

        // expect: `[id="sibling-51.1"]` has count 0.
        await expect(page.locator('[id="sibling-51.1"]')).toHaveCount(0);

        // expect: `[id="sibling-1.4"]` has count 0.
        await expect(page.locator('[id="sibling-1.4"]')).toHaveCount(0);

        // expect: `[id="sibling-50.4"]` has count 0.
        await expect(page.locator('[id="sibling-50.4"]')).toHaveCount(0);
      });

      await test.step('Confirm the valid totals are unchanged after the negative lookups.', async () => {
        // expect: `locator('[id^="sibling-"]').count()` is still 150.
        await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);

        // expect: `[id="sibling-50.3"]` remains visible.
        await expect(deepest).toBeAttached();
        await expect(deepest).toHaveCSS('visibility', 'visible');
      });
    });
  });
});

// From siblings-inventory.spec.ts
test.describe('siblings-inventory', () => {
  test.describe('Siblings section', () => {
    test('@regression Siblings section contains 150 sequential sibling ids across 50 tiers', async ({
      page,
    }) => {
      let siblingElements: import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
        const siblings = page.locator('#siblings');

        // expect: `#siblings` is visible and has classes `parent large-12 large-centered columns`.
        // Live layout: #siblings has a zero-height box (children are floated), so assert it is attached and rendered visible.
        await expect(siblings).toBeAttached();
        await expect(siblings).toHaveCSS('display', 'block');
        await expect(siblings).toHaveCSS('visibility', 'visible');
        await expect(siblings).toHaveClass('parent large-12 large-centered columns');

        // expect: `#siblings` has exactly one direct child element, `#sibling-1.1`.
        const children = await siblings.evaluate((element) =>
          Array.from(element.children).map((child) => child.id),
        );
        expect(children).toEqual(['sibling-1.1']);
      });

      await test.step('Count all elements whose id starts with `sibling-`.', async () => {
        siblingElements = page.locator('[id^="sibling-"]');

        // expect: There are exactly 150 matching elements.
        await expect(siblingElements).toHaveCount(150);
      });

      await test.step('Read ids in DOM order.', async () => {
        const ids = await siblingElements.evaluateAll((elements) =>
          elements.map((element) => element.id),
        );

        // expect: The sequence starts with `sibling-1.1`, `sibling-1.2`, `sibling-1.3`, `sibling-2.1`.
        expect(ids.slice(0, 4)).toEqual([
          'sibling-1.1',
          'sibling-1.2',
          'sibling-1.3',
          'sibling-2.1',
        ]);

        // expect: The sequence ends with `sibling-50.1`, `sibling-50.2`, `sibling-50.3`.
        expect(ids.slice(-3)).toEqual(['sibling-50.1', 'sibling-50.2', 'sibling-50.3']);

        // expect: Every tier number from 1 to 50 has exactly three ids (`.1`, `.2`, `.3`), with no gaps or duplicates.
        const expectedIds: string[] = [];
        for (let tier = 1; tier <= 50; tier++) {
          for (let item = 1; item <= 3; item++) {
            expectedIds.push(`sibling-${tier}.${item}`);
          }
        }
        expect(ids).toEqual(expectedIds);
        expect(new Set(ids).size).toBe(150);
        for (let tier = 1; tier <= 50; tier++) {
          const tierIds = ids.filter((id) => id.startsWith(`sibling-${tier}.`));
          expect(tierIds).toEqual([`sibling-${tier}.1`, `sibling-${tier}.2`, `sibling-${tier}.3`]);
        }
      });
    });
  });
});

// From siblings-nesting.spec.ts
test.describe('siblings-nesting', () => {
  test.describe('Siblings section', () => {
    test('@regression Sibling tiers are deeply nested parent chains', async ({ page }) => {
      let sibling: (id: string) => import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
        sibling = (id: string) => page.locator(`[id="${id}"]`);

        // expect: `[id="sibling-1.1"]` has classes `parent large-12 columns tier-1 item-1`.
        await expect(sibling('sibling-1.1')).toHaveClass('parent large-12 columns tier-1 item-1');

        // expect: `[id="sibling-1.2"]` has classes `large-12 tier-1 item-2` and exact text '1.2'.
        await expect(sibling('sibling-1.2')).toHaveClass('large-12 tier-1 item-2');
        await expect(sibling('sibling-1.2')).toHaveText('1.2');

        // expect: `[id="sibling-1.3"]` has classes `large-12 tier-1 item-3` and exact text '1.3'.
        await expect(sibling('sibling-1.3')).toHaveClass('large-12 tier-1 item-3');
        await expect(sibling('sibling-1.3')).toHaveText('1.3');
      });

      await test.step('Check parent-child relations for the first tiers.', async () => {
        const childIds = async (id: string) =>
          sibling(id).evaluate((element) => Array.from(element.children).map((child) => child.id));

        // expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` are direct children of `[id="sibling-1.1"]`.
        expect(await childIds('sibling-1.1')).toEqual([
          'sibling-1.2',
          'sibling-1.3',
          'sibling-2.1',
        ]);

        // expect: `[id="sibling-2.1"]` has classes `parent large-12 columns tier-2 item-1`.
        await expect(sibling('sibling-2.1')).toHaveClass('parent large-12 columns tier-2 item-1');

        // expect: `[id="sibling-2.2"]`, `[id="sibling-2.3"]` and `[id="sibling-3.1"]` are direct children of `[id="sibling-2.1"]`.
        expect(await childIds('sibling-2.1')).toEqual([
          'sibling-2.2',
          'sibling-2.3',
          'sibling-3.1',
        ]);
      });

      await test.step('Check the deepest tier.', async () => {
        // expect: `[id="sibling-50.1"]` has classes `parent large-12 columns tier-50 item-1` and contains `[id="sibling-50.2"]` and `[id="sibling-50.3"]`.
        await expect(sibling('sibling-50.1')).toHaveClass('parent large-12 columns tier-50 item-1');
        await expect(sibling('sibling-50.1').locator('[id="sibling-50.2"]')).toHaveCount(1);
        await expect(sibling('sibling-50.1').locator('[id="sibling-50.3"]')).toHaveCount(1);

        // expect: `[id="sibling-50.2"]` has exact text '50.2' and `[id="sibling-50.3"]` has exact text '50.3'.
        await expect(sibling('sibling-50.2')).toHaveText('50.2');
        await expect(sibling('sibling-50.3')).toHaveText('50.3');
      });

      await test.step('Measure ancestor counts before `#content`.', async () => {
        const divAncestors = (id: string) =>
          sibling(id).evaluate((element) => {
            let count = 0;
            let node = element.parentElement;
            while (node && node.id !== 'content') {
              if (node.tagName === 'DIV') {
                count++;
              }
              node = node.parentElement;
            }
            return count;
          });

        // expect: `[id="sibling-1.1"]` has 53 `<div>` ancestors.
        expect(await divAncestors('sibling-1.1')).toBe(53);

        // expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` each have 54 `<div>` ancestors.
        expect(await divAncestors('sibling-1.2')).toBe(54);
        expect(await divAncestors('sibling-1.3')).toBe(54);
        expect(await divAncestors('sibling-2.1')).toBe(54);

        // expect: `[id="sibling-50.1"]` has 102 `<div>` ancestors.
        expect(await divAncestors('sibling-50.1')).toBe(102);

        // expect: `[id="sibling-50.3"]` has 103 `<div>` ancestors, the maximum among sibling elements.
        expect(await divAncestors('sibling-50.3')).toBe(103);
        const allAncestorCounts = await page.locator('[id^="sibling-"]').evaluateAll((elements) =>
          elements.map((element) => {
            let count = 0;
            let node = element.parentElement;
            while (node && node.id !== 'content') {
              if (node.tagName === 'DIV') {
                count++;
              }
              node = node.parentElement;
            }
            return { id: element.id, count };
          }),
        );
        const maxCount = Math.max(...allAncestorCounts.map((entry) => entry.count));
        expect(maxCount).toBe(103);
        expect(allAncestorCounts.find((entry) => entry.id === 'sibling-50.3')?.count).toBe(103);
      });
    });
  });
});

// From table-body.spec.ts
test.describe('table-body', () => {
  test.describe('Large table headers and rows', () => {
    test('@regression Table body contains 50 rows and 2500 numbered cells', async ({ page }) => {
      let bodyRows: import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
        bodyRows = page.locator('#large-table tbody tr');

        // expect: `#large-table tbody tr` has count 50.
        await expect(bodyRows).toHaveCount(50);

        // expect: `#large-table tbody td` has count 2500.
        await expect(page.locator('#large-table tbody td')).toHaveCount(2500);

        // expect: `#large-table tr` total is 51 (1 header + 50 body rows).
        await expect(page.locator('#large-table tr')).toHaveCount(51);
      });

      await test.step('Inspect row classes and dimensions.', async () => {
        // expect: Body rows have classes `row-1` through `row-50` in order, and no body row has an id.
        const rowInfo = await bodyRows.evaluateAll((rows) =>
          rows.map((row) => ({
            id: row.getAttribute('id'),
            className: row.className,
            cellCount: row.children.length,
            cellClasses: Array.from(row.children).map((cell) => cell.className),
            cellTexts: Array.from(row.children).map((cell) => cell.textContent ?? ''),
            cellIds: Array.from(row.children).map((cell) => cell.getAttribute('id')),
          })),
        );
        expect(rowInfo).toHaveLength(50);
        rowInfo.forEach((row, rowIndex) => {
          const rowNumber = rowIndex + 1;
          expect(row.id).toBeNull();
          expect(row.className).toBe(`row-${rowNumber}`);
          expect(row.cellCount).toBe(50);
          expect(row.cellClasses).toEqual(
            Array.from({ length: 50 }, (_, colIndex) => `column-${colIndex + 1}`),
          );
          expect(row.cellTexts).toEqual(
            Array.from({ length: 50 }, (_, colIndex) => `${rowNumber}.${colIndex + 1}`),
          );
          expect(row.cellIds.every((id) => id === null)).toBe(true);
        });
      });

      await test.step('Inspect cell text.', async () => {
        // expect: Row `row-1` cells read '1.1' through '1.50'; `tr.row-1 td.column-1` has exact text '1.1' and `tr.row-1 td.column-50` has exact text '1.50'.
        await expect(page.locator('#large-table tr.row-1 td')).toHaveText(
          Array.from({ length: 50 }, (_, index) => `1.${index + 1}`),
        );
        await expect(page.locator('#large-table tr.row-1 td.column-1')).toHaveText('1.1');
        await expect(page.locator('#large-table tr.row-1 td.column-50')).toHaveText('1.50');

        // expect: Row `row-25` cell `td.column-25` has exact text '25.25'.
        await expect(page.locator('#large-table tr.row-25 td.column-25')).toHaveText('25.25');

        // expect: Row `row-50` cells read '50.1' through '50.50'; `tr.row-50 td.column-50` has exact text '50.50'.
        await expect(page.locator('#large-table tr.row-50 td')).toHaveText(
          Array.from({ length: 50 }, (_, index) => `50.${index + 1}`),
        );
        await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');

        // expect: No `tbody td` has empty text, and no `td` has an id.
        const cellChecks = await page.locator('#large-table tbody td').evaluateAll((cells) =>
          cells.map((cell) => ({
            text: cell.textContent ?? '',
            id: cell.getAttribute('id'),
          })),
        );
        expect(cellChecks).toHaveLength(2500);
        expect(cellChecks.every((cell) => cell.text.trim() !== '')).toBe(true);
        expect(cellChecks.every((cell) => cell.id === null)).toBe(true);
      });
    });
  });
});

// From table-headers.spec.ts
test.describe('table-headers', () => {
  test.describe('Large table headers and rows', () => {
    test('@regression Table has 50 labelled header cells wrapped deeply', async ({ page }) => {
      let headerCells: import('@playwright/test').Locator;

      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
        const table = page.locator('#large-table');

        // expect: `#large-table` is visible and is a `<table>`.
        await expect(table).toBeVisible();
        expect(await table.evaluate((element) => element.tagName)).toBe('TABLE');

        // expect: `#large-table` has 51 `<div>` ancestors before `#content` (50 wrappers + `div.example`).
        const divAncestorsBeforeContent = await table.evaluate((element) => {
          let count = 0;
          let node = element.parentElement;
          while (node && node.id !== 'content') {
            if (node.tagName === 'DIV') {
              count++;
            }
            node = node.parentElement;
          }
          return count;
        });
        expect(divAncestorsBeforeContent).toBe(51);
      });

      await test.step('Inspect the table header row.', async () => {
        // expect: `#large-table thead tr` has count 1.
        await expect(page.locator('#large-table thead tr')).toHaveCount(1);

        // expect: `#large-table thead th` has count 50.
        headerCells = page.locator('#large-table thead th');
        await expect(headerCells).toHaveCount(50);

        // expect: Header ids run from `header-1` through `header-50` in DOM order.
        const headerIds = await headerCells.evaluateAll((cells) => cells.map((cell) => cell.id));
        const expectedIds = Array.from({ length: 50 }, (_, index) => `header-${index + 1}`);
        expect(headerIds).toEqual(expectedIds);
      });

      await test.step('Inspect header cell contents.', async () => {
        // expect: Every `th` contains a `span` whose class is `column-1` ... `column-50` matching its column number.
        const headerContents = await headerCells.evaluateAll((cells) =>
          cells.map((cell) => {
            const spans = Array.from(cell.querySelectorAll('span'));
            return {
              spanCount: spans.length,
              className: spans[0]?.className ?? null,
              text: spans[0]?.textContent ?? null,
            };
          }),
        );
        headerContents.forEach((content, index) => {
          const column = index + 1;
          expect(content.spanCount).toBe(1);
          expect(content.className).toBe(`column-${column}`);
          expect(content.text).toBe(String(column));
        });

        // expect: `#header-1` has exact text '1' and `#header-50` has exact text '50'.
        await expect(page.locator('#header-1')).toHaveText('1');
        await expect(page.locator('#header-50')).toHaveText('50');

        // expect: No `th` is empty.
        const headerTexts = await headerCells.allTextContents();
        for (const text of headerTexts) {
          expect(text.trim()).not.toBe('');
        }
      });
    });
  });
});

// From table-targeting.spec.ts
test.describe('table-targeting', () => {
  test.describe('Large table headers and rows', () => {
    test('@regression Table cell lookups work by role and class at the boundaries', async ({
      page,
    }) => {
      await test.step('Navigate to /large.', async () => {
        await page.goto('/large');
      });

      await test.step('Locate cells through semantic roles.', async () => {
        // expect: `getByRole('cell', { name: '1.1', exact: true })` resolves to exactly one cell with text '1.1'.
        const cell11 = page.getByRole('cell', { name: '1.1', exact: true });
        await expect(cell11).toHaveCount(1);
        await expect(cell11).toHaveText('1.1');

        // expect: `getByRole('cell', { name: '50.50', exact: true })` resolves to exactly one cell with text '50.50'.
        const cell5050 = page.getByRole('cell', { name: '50.50', exact: true });
        await expect(cell5050).toHaveCount(1);
        await expect(cell5050).toHaveText('50.50');

        // expect: `getByRole('cell', { name: '25.25', exact: true })` resolves to exactly one cell with text '25.25'.
        const cell2525 = page.getByRole('cell', { name: '25.25', exact: true });
        await expect(cell2525).toHaveCount(1);
        await expect(cell2525).toHaveText('25.25');
      });

      await test.step('Locate first and last cells through row/column classes.', async () => {
        // expect: `#large-table tr.row-1 td.column-1` has text '1.1'.
        await expect(page.locator('#large-table tr.row-1 td.column-1')).toHaveText('1.1');

        // expect: `#large-table tr.row-50 td.column-50` has text '50.50'.
        await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');

        // expect: `#large-table tr.row-50 td.column-1` has text '50.1'.
        await expect(page.locator('#large-table tr.row-50 td.column-1')).toHaveText('50.1');

        // expect: `#large-table tr.row-1 td.column-50` has text '1.50'.
        await expect(page.locator('#large-table tr.row-1 td.column-50')).toHaveText('1.50');
      });

      await test.step('Try out-of-range table locators.', async () => {
        // expect: `#large-table tr.row-51` has count 0.
        await expect(page.locator('#large-table tr.row-51')).toHaveCount(0);

        // expect: `#large-table td.column-51` has count 0.
        await expect(page.locator('#large-table td.column-51')).toHaveCount(0);

        // expect: `#header-0` and `#header-51` have count 0.
        await expect(page.locator('#header-0')).toHaveCount(0);
        await expect(page.locator('#header-51')).toHaveCount(0);

        // expect: `getByRole('cell', { name: '51.1', exact: true })` has count 0.
        await expect(page.getByRole('cell', { name: '51.1', exact: true })).toHaveCount(0);
      });
    });
  });
});
