// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Consistency and reset behavior', () => {
  test('Row accessibility attributes and geometry stay consistent in a middle window', async ({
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
