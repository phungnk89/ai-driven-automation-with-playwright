// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Resizing with the mobile menu open preserves the open state', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;

    await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click #menu-toggle.', async () => {
      await page.setViewportSize(VIEWPORTS.mobile);
      await page.goto('/responsive');
      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');
      await toggle.click();

      // expect: #site-nav is visible with class open; #menu-toggle aria-expanded is 'true'.
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });

    await test.step('Resize the viewport to 1280x800 and wait for layout.', async () => {
      await page.setViewportSize(VIEWPORTS.desktop);

      // expect: #menu-toggle becomes hidden.
      await expect(toggle).toBeHidden();

      // expect: #site-nav remains visible (desktop navigation) and computed ::after content of #layout-name is '"desktop"'.
      await expect(nav).toBeVisible();
      await expect.poll(() => afterContent(page)).toBe('"desktop"');

      // expect: #site-nav still has class open and #menu-toggle aria-expanded remains 'true' (no JS resize handler resets the state).
      await expect(nav).toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      // expect: #cards becomes three-column.
      await expect.poll(() => gridTracks(page)).toBe(3);
    });

    await test.step('Resize the viewport back to 375x800.', async () => {
      await page.setViewportSize(VIEWPORTS.mobile);

      // expect: #menu-toggle is visible again with aria-expanded 'true'.
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      // expect: #site-nav is visible because it still has class open.
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);

      // expect: Computed ::after content of #layout-name returns to '"mobile"'.
      await expect.poll(() => afterContent(page)).toBe('"mobile"');
    });
  });
});
