// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks, cardTops } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Breakpoint boundary at 640px and 641px', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;

    await test.step('Set viewport to 640x800 and navigate to https://the-internet.herokuapp.com/responsive.', async () => {
      await page.setViewportSize(VIEWPORTS.mobileBoundary);
      await page.goto('/responsive');
      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');

      // expect: #menu-toggle is visible (computed display 'block').
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveCSS('display', 'block');

      // expect: #site-nav is hidden (computed display 'none').
      await expect(nav).toBeHidden();
      await expect(nav).toHaveCSS('display', 'none');

      // expect: Computed ::after content of #layout-name is '"mobile"'.
      await expect.poll(() => afterContent(page)).toBe('"mobile"');

      // expect: #cards has a single column (gridTemplateColumns resolves to one track) and the three cards have different top coordinates.
      await expect.poll(() => gridTracks(page)).toBe(1);
      const mobileTops = await cardTops(page);
      expect(new Set(mobileTops).size).toBe(3);
    });

    await test.step('Resize the viewport to 641x800 and wait for layout.', async () => {
      await page.setViewportSize(VIEWPORTS.desktopBoundary);

      // expect: #menu-toggle becomes hidden (computed display 'none').
      await expect(toggle).toBeHidden();
      await expect(toggle).toHaveCSS('display', 'none');

      // expect: #site-nav becomes visible (computed display 'block').
      await expect(nav).toBeVisible();
      await expect(nav).toHaveCSS('display', 'block');

      // expect: Computed ::after content of #layout-name becomes '"desktop"'.
      await expect.poll(() => afterContent(page)).toBe('"desktop"');

      // expect: #cards resolves to three columns and all three cards share the same top coordinate.
      await expect.poll(() => gridTracks(page)).toBe(3);
      const desktopTops = await cardTops(page);
      expect(Math.max(...desktopTops) - Math.min(...desktopTops)).toBeLessThanOrEqual(1);
    });

    await test.step('Resize back to 640x800.', async () => {
      await page.setViewportSize(VIEWPORTS.mobileBoundary);

      // expect: The layout returns to mobile: toggle visible, nav hidden, layout pseudo-content '"mobile"', single-column cards.
      await expect(toggle).toBeVisible();
      await expect(nav).toBeHidden();
      await expect.poll(() => afterContent(page)).toBe('"mobile"');
      await expect.poll(() => gridTracks(page)).toBe(1);
    });
  });
});
