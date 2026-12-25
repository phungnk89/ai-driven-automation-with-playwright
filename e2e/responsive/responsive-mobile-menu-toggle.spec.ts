// spec: specs/responsive.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { VIEWPORTS } from '../../data/viewports';

test.describe('Responsive Layout', () => {
  test('Mobile menu toggle opens and closes the navigation', async ({ page }) => {
    let toggle: import('@playwright/test').Locator;
    let nav: import('@playwright/test').Locator;

    await test.step('Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and verify initial state.', async () => {
      await page.setViewportSize(VIEWPORTS.mobile);
      await page.goto('/responsive');
      toggle = page.locator('#menu-toggle');
      nav = page.locator('#site-nav');

      // expect: #menu-toggle is visible with aria-expanded 'false'; #site-nav is hidden with no open class.
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);
    });

    await test.step('Click #menu-toggle.', async () => {
      await toggle.click();

      // expect: #site-nav becomes visible and has class open.
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);

      // expect: #menu-toggle aria-expanded becomes 'true'.
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      // expect: The four nav links become visible.
      const links = nav.getByRole('link');
      await expect(links).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(links.nth(i)).toBeVisible();
      }
    });

    await test.step('Click #menu-toggle again.', async () => {
      await toggle.click();

      // expect: #site-nav becomes hidden and loses class open.
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);

      // expect: #menu-toggle aria-expanded becomes 'false'.
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Repeat open and close once more to confirm toggling remains stable.', async () => {
      await toggle.click();
      // expect: Each click alternates visibility of #site-nav and aria-expanded of #menu-toggle.
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await toggle.click();
      await expect(nav).toBeHidden();
      await expect(nav).not.toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Focus #menu-toggle and press Enter on the keyboard.', async () => {
      await toggle.focus();
      await page.keyboard.press('Enter');

      // expect: #site-nav opens (visible, class open, aria-expanded 'true').
      await expect(nav).toBeVisible();
      await expect(nav).toHaveClass(/\bopen\b/);
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });
  });
});
