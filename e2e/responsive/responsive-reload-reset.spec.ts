// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { afterContent, gridTracks } from '../../utils/responsive';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Reload resets navigation result and menu state', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;

    await test.step("Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, open the menu, and click 'Pricing'.", async () => {
      await page.setViewportSize(VIEWPORTS.mobile);
      await page.goto('/responsive');
      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');
      await toggle.click();
      await nav.getByRole('link', { name: 'Pricing', exact: true }).click();

      // expect: #nav-result reads 'You clicked Pricing'.
      await expect(page.locator('#nav-result')).toHaveText('You clicked Pricing');

      // expect: Menu is closed: #site-nav hidden, #menu-toggle aria-expanded 'false'.
      await expect(nav).toBeHidden();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #nav-result is reset to 'No menu item clicked'.
      await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');

      // expect: #menu-toggle aria-expanded is 'false' and #site-nav is hidden without class open.
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);

      // expect: Computed ::after content of #layout-name is '"mobile"' and #cards is single-column.
      await expect.poll(() => afterContent(page)).toBe('"mobile"');
      await expect.poll(() => gridTracks(page)).toBe(1);
    });

    await test.step('Resize the viewport to 1280x800 and reload the page.', async () => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await page.reload();

      // expect: After reload at 1280px, #nav-result is 'No menu item clicked'.
      await expect(page.locator('#nav-result')).toHaveText('No menu item clicked');

      // expect: #menu-toggle is hidden, #site-nav is visible, and #layout-name pseudo-content is '"desktop"'.
      await expect(toggle).toBeHidden();
      await expect(nav).toBeVisible();
      await expect.poll(() => afterContent(page)).toBe('"desktop"');

      // expect: #cards is three-column.
      await expect.poll(() => gridTracks(page)).toBe(3);
    });
  });
});
