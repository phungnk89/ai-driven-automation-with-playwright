// spec: specs/virtual-list.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial render and windowing', () => {
  test('Initial page state and first rendered window', async ({ page }) => {
    let viewport: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/virtual_list.', async () => {
      await page.goto('/virtual_list');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Virtualized List" is visible and the description paragraph mentions "10,000 items".
      await expect(page.getByRole('heading', { name: 'Virtualized List', level: 3 })).toBeVisible();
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
      expect(await page.locator('#spacer').evaluate((el) => (el as HTMLElement).style.height)).toBe(
        '300000px',
      );
    });

    await test.step('Inspect the rendered rows.', async () => {
      // expect: `#rendered-range` text is exactly "Rows in the DOM: 1 to 20 of 10000".
      await expect(page.locator('#rendered-range')).toHaveText('Rows in the DOM: 1 to 20 of 10000');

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
