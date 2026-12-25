// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks, cardRects, noHorizontalOverflow } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Mobile layout at 375px', async ({ page }) => {
    await test.step('Set viewport to 375x800, then navigate to https://the-internet.herokuapp.com/responsive.', async () => {
      await page.setViewportSize(VIEWPORTS.mobile);
      await page.goto('/responsive');

      // expect: Heading 'Responsive Layout' is visible.
      await expect(
        page.getByRole('heading', { name: 'Responsive Layout', level: 3 }),
      ).toBeVisible();

      // expect: Computed ::after content of #layout-name is '"mobile"'.
      await expect.poll(() => afterContent(page)).toBe('"mobile"');
    });

    await test.step('Check mobile navigation controls.', async () => {
      const toggle = page.locator('#menu-toggle');
      const nav = page.locator('#site-nav');

      // expect: #menu-toggle is visible with text '☰ Menu', aria-label 'Menu', aria-controls 'site-nav', and aria-expanded 'false'.
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveText('☰ Menu');
      await expect(toggle).toHaveAttribute('aria-label', 'Menu');
      await expect(toggle).toHaveAttribute('aria-controls', 'site-nav');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');

      // expect: #site-nav is hidden and does not have class open.
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);

      // expect: The nav links Home, Products, Pricing, Contact exist in the DOM but are not visible.
      const links = nav.locator('a');
      await expect(links).toHaveCount(4);
      await expect(links).toHaveText(['Home', 'Products', 'Pricing', 'Contact']);
      for (let i = 0; i < 4; i++) {
        await expect(links.nth(i)).toBeHidden();
      }
    });

    await test.step('Check stacked cards and overflow.', async () => {
      // expect: #cards computes to a single-column grid.
      await expect.poll(() => gridTracks(page)).toBe(1);

      // expect: The three cards appear in source order with increasing top coordinates (stacked vertically).
      const rects = await cardRects(page);
      expect(rects).toHaveLength(3);
      expect(rects[0].top).toBeLessThan(rects[1].top);
      expect(rects[1].top).toBeLessThan(rects[2].top);

      // expect: document.documentElement.scrollWidth is less than or equal to window.innerWidth.
      expect(await noHorizontalOverflow(page)).toBe(true);

      // expect: #nav-result reads 'No menu item clicked'.
      await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');
    });
  });
});
