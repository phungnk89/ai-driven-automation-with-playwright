// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Desktop nav links update result without navigation', async ({ page }) => {
    let nav: import('@playwright/test').Locator;
    let result: import('@playwright/test').Locator;

    await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/responsive.', async () => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await page.goto('/responsive');
      const toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');
      result = page.locator('#nav-result');

      // expect: #menu-toggle is hidden and #site-nav is visible.
      await expect(toggle).toBeHidden();
      await expect(nav).toBeVisible();

      // expect: #nav-result reads 'No menu item clicked'.
      await expect(result).toHaveText('No menu item clicked');
    });

    await test.step('Click each nav link in turn: Home, Products, Pricing, Contact.', async () => {
      for (const name of ['Home', 'Products', 'Pricing', 'Contact']) {
        await nav.getByRole('link', { name, exact: true }).click();

        // expect: After each click #nav-result reads 'You clicked <name>'.
        await expect(result).toHaveText(`You clicked ${name}`);
      }
    });

    await test.step('Verify navigation side effects after the clicks.', async () => {
      // expect: URL remains https://the-internet.herokuapp.com/responsive with no hash fragment.
      await expect(page).toHaveURL('/responsive');

      // expect: #site-nav remains visible throughout.
      await expect(nav).toBeVisible();
    });
  });
});
