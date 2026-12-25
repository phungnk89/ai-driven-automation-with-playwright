// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From bottom-window-clamp.spec.ts
test.describe('bottom-window-clamp', () => {
  test.describe('Bottom boundary and scrolling methods', () => {
    test('@regression Scrolling to the bottom renders and clamps the final window', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: Initial range is "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Set `#viewport.scrollTop` to 999999 (beyond max scroll) and wait for the scroll render.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 999999;
        });
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

        // expect: `#viewport` scrollTop is clamped to 299602 (max scroll = 300000 - 398).
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(299602);

        // expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

        // expect: Exactly 19 `.virtual-row` elements are rendered with consecutive indexes 9982 through 10000.
        await expect(rows).toHaveCount(19);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 19 }, (_, i) => 9982 + i));

        // expect: The first row is "Item 9982" with inline top "299430px" and the last row is "Item 10000" with inline top "299970px".
        await expect(rows.first()).toHaveText('Item 9982');
        await expect(rows.last()).toHaveText('Item 10000');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('299430px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('299970px');

        // expect: No `.virtual-row` has a `data-index` greater than 10000.
        const maxIndex = Math.max(
          ...(await rows.evaluateAll((els) =>
            els.map((el) => Number(el.getAttribute('data-index'))),
          )),
        );
        expect(maxIndex).toBeLessThanOrEqual(10000);
      });

      await test.step('Set `#viewport.scrollTop` to 299400.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 299400;
        });
        await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

        // expect: `#rendered-range` text becomes "Rows in the DOM: 9976 to 10000 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

        // expect: Exactly 25 rows are rendered, indexes 9976 through 10000; first "Item 9976" top "299250px", last "Item 10000" top "299970px".
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => 9976 + i));
        await expect(rows.first()).toHaveText('Item 9976');
        await expect(rows.last()).toHaveText('Item 10000');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('299250px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('299970px');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial render and windowing', () => {
    test('@regression Initial page state and first rendered window', async ({ page }) => {
      let viewport: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Virtualized List" is visible and the description paragraph mentions "10,000 items".
        await expect(
          page.getByRole('heading', { name: 'Virtualized List', level: 3 }),
        ).toBeVisible();
        await expect(page.locator('.example > p').first()).toContainText('10,000 items');

        // expect: `#viewport` has role "list", aria-label "Virtualized list", tabindex "0", computed overflow-y "auto" and height 400px (clientHeight 398, scrollHeight 300000).
        viewport = page.locator('#viewport');
        await expect(viewport).toHaveAttribute('role', 'list');
        await expect(viewport).toHaveAttribute('aria-label', 'Virtualized list');
        await expect(viewport).toHaveAttribute('tabindex', '0');
        expect(
          await viewport.evaluate((el) => {
            const style = getComputedStyle(el);
            return {
              overflowY: style.overflowY,
              height: style.height,
              clientHeight: el.clientHeight,
              scrollHeight: el.scrollHeight,
            };
          }),
        ).toEqual({
          overflowY: 'auto',
          height: '400px',
          clientHeight: 398,
          scrollHeight: 300000,
        });

        // expect: `#spacer` inline height is "300000px".
        expect(
          await page.locator('#spacer').evaluate((el) => (el as HTMLElement).style.height),
        ).toBe('300000px');
      });

      await test.step('Inspect the rendered rows.', async () => {
        // expect: `#rendered-range` text is exactly "Rows in the DOM: 1 to 20 of 10000".
        await expect(page.locator('#rendered-range')).toHaveText(
          'Rows in the DOM: 1 to 20 of 10000',
        );

        // expect: Exactly 20 `.virtual-row` elements exist with `data-index` values 1 through 20 in order.
        const rows = page.locator('.virtual-row');
        await expect(rows).toHaveCount(20);
        await expect
          .poll(() =>
            rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
          )
          .toEqual(Array.from({ length: 20 }, (_, i) => i + 1));

        // expect: Each row has role "listitem", text "Item N" matching its data-index, computed height 30px and position absolute.
        const rowDetails = await rows.evaluateAll((els) =>
          els.map((el) => ({
            index: Number(el.getAttribute('data-index')),
            role: el.getAttribute('role'),
            text: el.textContent,
            height: getComputedStyle(el).height,
            position: getComputedStyle(el).position,
          })),
        );
        expect(
          rowDetails.map((r) => ({ role: r.role, height: r.height, position: r.position })),
        ).toEqual(
          Array.from({ length: 20 }, () => ({
            role: 'listitem',
            height: '30px',
            position: 'absolute',
          })),
        );
        for (const row of rowDetails) {
          expect(row.text).toBe(`Item ${row.index}`);
        }

        // expect: The first row ("Item 1") has inline top "0px" and the last row ("Item 20") has inline top "570px".
        await expect(rows.first()).toHaveText('Item 1');
        await expect(rows.last()).toHaveText('Item 20');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('0px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('570px');
      });

      await test.step('Check that far-away items are not in the DOM.', async () => {
        // expect: `.virtual-row[data-index="5000"]` and `.virtual-row[data-index="9999"]` have count 0.
        await expect(page.locator('.virtual-row[data-index="5000"]')).toHaveCount(0);
        await expect(page.locator('.virtual-row[data-index="9999"]')).toHaveCount(0);

        // expect: The viewport contains no `.virtual-row` with text "Item 5000" or "Item 9999".
        await expect(viewport.locator('.virtual-row', { hasText: 'Item 5000' })).toHaveCount(0);
        await expect(viewport.locator('.virtual-row', { hasText: 'Item 9999' })).toHaveCount(0);
      });
    });
  });
});

// From keyboard-scroll.spec.ts
test.describe('keyboard-scroll', () => {
  test.describe('Bottom boundary and scrolling methods', () => {
    test('@regression Keyboard scrolling with PageDown and End', async ({ page }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list and focus `#viewport`.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        await viewport.focus();

        // expect: `#viewport` is focused (it has tabindex "0") and scrollTop is 0.
        await expect(viewport).toBeFocused();
        await expect(viewport).toHaveAttribute('tabindex', '0');
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
      });

      await test.step('Press PageDown and wait for the scroll render.', async () => {
        await page.keyboard.press('PageDown');
        await expect(range).toHaveText('Rows in the DOM: 7 to 32 of 10000');

        // expect: `#viewport` scrollTop becomes 358.
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(358);

        // expect: `#rendered-range` text becomes "Rows in the DOM: 7 to 32 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 7 to 32 of 10000');

        // expect: Range 7 to 32 (26 rows) is rendered with indexes 7 through 32, first "Item 7".
        await expect(rows).toHaveCount(26);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 26 }, (_, i) => 7 + i));
        await expect(rows.first()).toHaveText('Item 7');
      });

      await test.step('Press End and wait for the scroll render.', async () => {
        await page.keyboard.press('End');
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

        // expect: `#viewport` scrollTop becomes 299602.
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(299602);

        // expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

        // expect: "Item 10000" is visible and rows count is 19.
        await expect(rows).toHaveCount(19);
        await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveText('Item 10000');
        await expect(page.locator('.virtual-row[data-index="10000"]')).toBeVisible();
      });
    });
  });
});

// From middle-window.spec.ts
test.describe('middle-window', () => {
  test.describe('Initial render and windowing', () => {
    test('@regression Scrolling to the middle renders the matching window', async ({ page }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Set `#viewport.scrollTop` to 150000 (via `locator.evaluate`) and wait for the scroll render.', async () => {
        await viewport.evaluate((el, top) => {
          el.scrollTop = top;
        }, 150000);

        // expect: `#viewport` scrollTop is 150000.
        await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(150000);

        // expect: `#rendered-range` text becomes "Rows in the DOM: 4996 to 5020 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');

        // expect: Exactly 25 `.virtual-row` elements are rendered with consecutive `data-index` values 4996 through 5020.
        await expect(rows).toHaveCount(25);
        const expected = Array.from({ length: 25 }, (_, i) => 4996 + i);
        await expect
          .poll(() =>
            rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
          )
          .toEqual(expected);

        // expect: The first row is "Item 4996" with inline top "149850px" and the last row is "Item 5020" with inline top "150570px".
        await expect(rows.first()).toHaveText('Item 4996');
        await expect(rows.last()).toHaveText('Item 5020');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('149850px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('150570px');

        // expect: All 25 data-index values are unique and no row outside 4996..5020 exists.
        const indexes = await rows.evaluateAll((els) =>
          els.map((el) => Number(el.getAttribute('data-index'))),
        );
        expect(new Set(indexes).size).toBe(25);
        expect(indexes.every((index) => index >= 4996 && index <= 5020)).toBe(true);
      });
    });
  });
});

// From mouse-wheel-scroll.spec.ts
test.describe('mouse-wheel-scroll', () => {
  test.describe('Bottom boundary and scrolling methods', () => {
    test('@regression Mouse wheel scrolling over the viewport updates the window', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Hover `#viewport` and perform `page.mouse.wheel(0, 300)`; wait for the scroll event to render.', async () => {
        await viewport.hover();
        await page.mouse.wheel(0, 300);
        await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

        // expect: `#viewport` scrollTop becomes 300.
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(300);

        // expect: `#rendered-range` text becomes "Rows in the DOM: 6 to 30 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

        // expect: Exactly 25 rows are rendered with indexes 6 through 30.
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => 6 + i));

        // expect: "Item 6" is visible at the top of the rendered window (inline top "150px").
        await expect(rows.first()).toHaveText('Item 6');
        await expect(rows.first()).toBeVisible();
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('150px');
      });
    });
  });
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  test.describe('Consistency and reset behavior', () => {
    test('@regression Reload resets scroll position and rendered window', async ({ page }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Set `#viewport.scrollTop` to 999999.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 999999;
        });
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');

        // expect: `#rendered-range` shows "Rows in the DOM: 9982 to 10000 of 10000" and "Item 10000" is visible.
        await expect(range).toHaveText('Rows in the DOM: 9982 to 10000 of 10000');
        await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveText('Item 10000');
        await expect(page.locator('.virtual-row[data-index="10000"]')).toBeVisible();
      });

      await test.step('Reload the page and wait for load.', async () => {
        await page.reload({ waitUntil: 'load' });

        // expect: `#viewport` scrollTop is 0.
        expect(await viewport.evaluate((el) => el.scrollTop)).toBe(0);

        // expect: `#rendered-range` text is "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

        // expect: Exactly 20 rows are rendered with indexes 1 through 20 and first row inline top "0px".
        await expect(rows).toHaveCount(20);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('0px');

        // expect: `.virtual-row[data-index="10000"]` has count 0.
        await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveCount(0);
      });
    });
  });
});

// From row-consistency.spec.ts
test.describe('row-consistency', () => {
  test.describe('Consistency and reset behavior', () => {
    test('@regression Row accessibility attributes and geometry stay consistent in a middle window', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;
      let list: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');
        list = page.getByRole('list', { name: 'Virtualized list' });

        // expect: Role "list" with accessible name "Virtualized list" is visible (getByRole("list", { name: "Virtualized list" })).
        await expect(list).toBeVisible();
      });

      await test.step('Set `#viewport.scrollTop` to 150000 and wait for the scroll render.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 150000;
        });
        await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');

        // expect: The list role contains exactly 25 listitem descendants (roles listitem on each `.virtual-row`).
        await expect(list.getByRole('listitem')).toHaveCount(25);
        await expect(rows).toHaveCount(25);

        // expect: `#rendered-range` text is "Rows in the DOM: 4996 to 5020 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 4996 to 5020 of 10000');

        // expect: Every rendered `.virtual-row` has a `data-index`, text exactly "Item <data-index>", inline top "<(data-index - 1) * 30>px" and computed height 30px.
        const details = await rows.evaluateAll((els) =>
          els.map((el) => {
            const index = Number(el.getAttribute('data-index'));
            return {
              index,
              role: el.getAttribute('role'),
              text: el.textContent,
              top: (el as HTMLElement).style.top,
              height: getComputedStyle(el).height,
            };
          }),
        );
        for (const detail of details) {
          expect(Number.isInteger(detail.index)).toBe(true);
          expect(detail.role).toBe('listitem');
          expect(detail.text).toBe(`Item ${detail.index}`);
          expect(detail.top).toBe(`${(detail.index - 1) * 30}px`);
          expect(detail.height).toBe('30px');
        }

        // expect: The data-index values are strictly ascending 4996, 4997, ..., 5020 with no duplicates or gaps.
        expect(details.map((detail) => detail.index)).toEqual(
          Array.from({ length: 25 }, (_, i) => 4996 + i),
        );

        // expect: The first rendered row's bounding box is 30px high and its top is above or at the viewport's top edge plus the buffer offset (inline top 149850px).
        const firstRow = rows.first();
        await expect(firstRow).toHaveText('Item 4996');
        expect(await firstRow.evaluate((el) => (el as HTMLElement).style.top)).toBe('149850px');
        const firstBox = await firstRow.boundingBox();
        const viewportBox = await viewport.boundingBox();
        expect(firstBox).not.toBeNull();
        expect(viewportBox).not.toBeNull();
        expect(firstBox!.height).toBe(30);
        expect(firstBox!.y).toBeLessThanOrEqual(viewportBox!.y);
      });
    });
  });
});

// From rows-created-on-demand.spec.ts
test.describe('rows-created-on-demand', () => {
  test.describe('Bottom boundary and scrolling methods', () => {
    test('@regression Far-away rows are created on demand and removed when scrolled away', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: Exactly 20 `.virtual-row` elements exist (indexes 1..20).
        await expect(rows).toHaveCount(20);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));

        // expect: `.virtual-row[data-index="9999"]` has count 0 and text "Item 9999" is not present in the DOM.
        await expect(page.locator('.virtual-row[data-index="9999"]')).toHaveCount(0);
        await expect(page.getByText('Item 9999', { exact: true })).toHaveCount(0);
      });

      await test.step('Set `#viewport.scrollTop` to 299400.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 299400;
        });
        await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 9976 to 10000 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 9976 to 10000 of 10000');

        // expect: `.virtual-row[data-index="9999"]` is visible with text "Item 9999".
        const row9999 = page.locator('.virtual-row[data-index="9999"]');
        await expect(row9999).toBeVisible();
        await expect(row9999).toHaveText('Item 9999');

        // expect: The last row "Item 10000" is visible.
        await expect(rows.last()).toHaveText('Item 10000');
        await expect(rows.last()).toBeVisible();

        // expect: `.virtual-row[data-index="1"]` has count 0 (top rows were removed from the DOM).
        await expect(page.locator('.virtual-row[data-index="1"]')).toHaveCount(0);

        // expect: Total `.virtual-row` count is 25.
        await expect(rows).toHaveCount(25);
      });

      await test.step('Set `#viewport.scrollTop` back to 0.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 0;
        });
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

        // expect: `#rendered-range` returns to "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');

        // expect: Exactly 20 rows with indexes 1 through 20 exist and "Item 1" is visible.
        await expect(rows).toHaveCount(20);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
        await expect(rows.first()).toHaveText('Item 1');
        await expect(rows.first()).toBeVisible();

        // expect: `.virtual-row[data-index="9999"]` and `.virtual-row[data-index="10000"]` have count 0 again.
        await expect(page.locator('.virtual-row[data-index="9999"]')).toHaveCount(0);
        await expect(page.locator('.virtual-row[data-index="10000"]')).toHaveCount(0);
      });
    });
  });
});

// From top-buffer-windows.spec.ts
test.describe('top-buffer-windows', () => {
  test.describe('Initial render and windowing', () => {
    test('@regression Small scroll offsets keep the buffer window anchored at item 1', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: Initial range is "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Set `#viewport.scrollTop` to 100.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 100;
        });
        await expect(range).toHaveText('Rows in the DOM: 1 to 23 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 1 to 23 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 23 of 10000');

        // expect: Exactly 23 rows are rendered, indexes 1 through 23; the last row "Item 23" has inline top "660px".
        await expect(rows).toHaveCount(23);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
        await expect(rows.last()).toHaveText('Item 23');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('660px');
      });

      await test.step('Set `#viewport.scrollTop` to 150.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 150;
        });
        await expect(range).toHaveText('Rows in the DOM: 1 to 25 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 1 to 25 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 25 of 10000');

        // expect: Exactly 25 rows are rendered, indexes 1 through 25; the last row "Item 25" has inline top "720px".
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
        await expect(rows.last()).toHaveText('Item 25');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('720px');
      });

      await test.step('Set `#viewport.scrollTop` to 300.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 300;
        });
        await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 6 to 30 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 6 to 30 of 10000');

        // expect: Exactly 25 rows are rendered, indexes 6 through 30.
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => 6 + i));

        // expect: The first row is "Item 6" with inline top "150px" and the last row is "Item 30" with inline top "870px".
        await expect(rows.first()).toHaveText('Item 6');
        await expect(rows.last()).toHaveText('Item 30');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('150px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('870px');
      });
    });
  });
});

// From window-boundary-math.spec.ts
test.describe('window-boundary-math', () => {
  test.describe('Initial render and windowing', () => {
    test('@regression Window boundaries at arbitrary scroll offsets follow the 30px row math', async ({
      page,
    }) => {
      let viewport: import('@playwright/test').Locator;
      let range: import('@playwright/test').Locator;
      let rows: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
        await page.goto('/virtual_list');
        viewport = page.locator('#viewport');
        range = page.locator('#rendered-range');
        rows = page.locator('.virtual-row');

        // expect: `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 1 to 20 of 10000');
      });

      await test.step('Set `#viewport.scrollTop` to 600.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 600;
        });
        await expect(range).toHaveText('Rows in the DOM: 16 to 40 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 16 to 40 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 16 to 40 of 10000');

        // expect: Exactly 25 rows are rendered, indexes 16 through 40; first "Item 16" top "450px", last "Item 40" top "1170px".
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => 16 + i));
        await expect(rows.first()).toHaveText('Item 16');
        await expect(rows.last()).toHaveText('Item 40');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('450px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('1170px');
      });

      await test.step('Set `#viewport.scrollTop` to 1000.', async () => {
        await viewport.evaluate((el) => {
          el.scrollTop = 1000;
        });
        await expect(range).toHaveText('Rows in the DOM: 29 to 53 of 10000');

        // expect: `#rendered-range` text is "Rows in the DOM: 29 to 53 of 10000".
        await expect(range).toHaveText('Rows in the DOM: 29 to 53 of 10000');

        // expect: Exactly 25 rows are rendered, indexes 29 through 53; first "Item 29" top "840px", last "Item 53" top "1560px".
        await expect(rows).toHaveCount(25);
        expect(
          await rows.evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-index')))),
        ).toEqual(Array.from({ length: 25 }, (_, i) => 29 + i));
        await expect(rows.first()).toHaveText('Item 29');
        await expect(rows.last()).toHaveText('Item 53');
        expect(await rows.first().evaluate((el) => (el as HTMLElement).style.top)).toBe('840px');
        expect(await rows.last().evaluate((el) => (el as HTMLElement).style.top)).toBe('1560px');
      });
    });
  });
});
