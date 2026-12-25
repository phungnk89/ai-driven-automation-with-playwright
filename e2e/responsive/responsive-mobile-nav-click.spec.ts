// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Mobile nav link click updates result and closes the menu', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;
    let result: import('@playwright/test').Locator;

    await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click #menu-toggle.', async () => {
      await page.setViewportSize(VIEWPORTS.mobile);
      await page.goto('/responsive');
      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');
      result = page.locator('#nav-result');
      await toggle.click();

      // expect: #site-nav is visible with class open and aria-expanded 'true'.
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      // expect: #nav-result reads 'No menu item clicked'.
      await expect(result).toHaveText('No menu item clicked');
    });

    await test.step("Click the 'Products' link.", async () => {
      await nav.getByRole('link', { name: 'Products', exact: true }).click();

      // expect: #nav-result reads 'You clicked Products'.
      await expect(result).toHaveText('You clicked Products');

      // expect: URL remains https://the-internet.herokuapp.com/responsive (no hash appended).
      await expect(page).toHaveURL('/responsive');

      // expect: #site-nav becomes hidden and loses class open.
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);

      // expect: #menu-toggle aria-expanded becomes 'false'.
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Open the menu again and click each remaining link in turn: Home, Pricing, Contact.', async () => {
      for (const name of ['Home', 'Pricing', 'Contact']) {
        await toggle.click();
        await expect(nav).toBeVisible();
        await expect(nav).toHaveClass(/\bopen\b/);
        await nav.getByRole('link', { name, exact: true }).click();

        // expect: After each click #nav-result reads 'You clicked <name>'.
        await expect(result).toHaveText(`You clicked ${name}`);

        // expect: After each click the URL stays https://the-internet.herokuapp.com/responsive and the menu closes (aria-expanded 'false', nav hidden).
        await expect(page).toHaveURL('/responsive');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(nav).toBeHidden();
      }
    });
  });
});
