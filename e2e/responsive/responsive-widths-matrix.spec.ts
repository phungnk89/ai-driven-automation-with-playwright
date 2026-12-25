// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks, cardTops, noHorizontalOverflow } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Across multiple viewport widths, layout switches only at 640px', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/responsive at 1280x800.', async () => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await page.goto('/responsive');

      // expect: Heading 'Responsive Layout' is visible.
      await expect(
        page.getByRole('heading', { name: 'Responsive Layout', level: 3 }),
      ).toBeVisible();

      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');
    });

    await test.step('For each width in [320, 375, 480, 600, 640], resize the viewport and wait for layout.', async () => {
      for (const width of [320, 375, 480, 600, 640]) {
        await page.setViewportSize({ width, height: 800 });

        // expect: At every width, #menu-toggle is visible and #site-nav is hidden.
        await expect
          .poll(() => toggle.isVisible(), { message: `toggle visible at ${width}px` })
          .toBe(true);
        await expect
          .poll(() => nav.isVisible(), { message: `nav hidden at ${width}px` })
          .toBe(false);

        // expect: Computed ::after content of #layout-name is '"mobile"'.
        await expect
          .poll(() => afterContent(page), { message: `layout at ${width}px` })
          .toBe('"mobile"');

        // expect: #cards has a single grid column and the three cards are stacked (distinct top coordinates).
        await expect.poll(() => gridTracks(page), { message: `columns at ${width}px` }).toBe(1);
        const tops = await cardTops(page);
        expect(new Set(tops).size, `card tops at ${width}px`).toBe(3);

        // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
        expect(await noHorizontalOverflow(page), `overflow at ${width}px`).toBe(true);
      }
    });

    await test.step('For each width in [641, 768, 1024, 1280], resize the viewport and wait for layout.', async () => {
      for (const width of [641, 768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 800 });

        // expect: At every width, #menu-toggle is hidden and #site-nav is visible.
        await expect
          .poll(() => toggle.isVisible(), { message: `toggle hidden at ${width}px` })
          .toBe(false);
        await expect
          .poll(() => nav.isVisible(), { message: `nav visible at ${width}px` })
          .toBe(true);

        // expect: Computed ::after content of #layout-name is '"desktop"'.
        await expect
          .poll(() => afterContent(page), { message: `layout at ${width}px` })
          .toBe('"desktop"');

        // expect: #cards resolves to three grid columns and all three cards share the same top coordinate.
        await expect.poll(() => gridTracks(page), { message: `columns at ${width}px` }).toBe(3);
        const tops = await cardTops(page);
        expect(
          Math.max(...tops) - Math.min(...tops),
          `card tops at ${width}px`,
        ).toBeLessThanOrEqual(1);

        // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
        expect(await noHorizontalOverflow(page), `overflow at ${width}px`).toBe(true);
      }
    });
  });
});
