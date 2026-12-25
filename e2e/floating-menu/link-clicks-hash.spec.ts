// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Menu link clicks update the hash without scrolling the page', async ({ page }) => {
    const menu = page.locator('#menu');
    const links = menu.locator('a');
    const heading = page.getByRole('heading', { name: 'Floating Menu', level: 3 });
    const expectMenuTop = async (expected: number, tolerance = 4) => {
      await expect
        .poll(
          async () => {
            const box = await menu.boundingBox();
            return box ? Math.abs(box.y - expected) : Number.POSITIVE_INFINITY;
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(tolerance);
    };
    const expectScrollAt1200 = async () => {
      await expect
        .poll(
          async () => {
            const scrollY = await page.evaluate(() => window.scrollY);
            return Math.abs(scrollY - 1200);
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(3);
    };
    const expectAllLinksClickable = async () => {
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        await expect(link).toBeInViewport();
      }
    };

    await test.step("Navigate to /floating_menu, scroll to y=1200, wait for the menu to stick, then click 'News' in #menu.", async () => {
      await page.goto('/floating_menu');
      await page.evaluate(() => {
        (window as unknown as { __noReloadMarker: string }).__noReloadMarker = 'kept';
        window.scrollTo(0, 1200);
      });
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1200);
      await expectMenuTop(70);

      await menu.getByRole('link', { name: 'News', exact: true }).click();

      // expect: location.hash becomes '#news'.
      await expect.poll(() => page.evaluate(() => location.hash)).toBe('#news');

      // expect: window.scrollY stays at about 1200 (no scroll jump because #news does not exist).
      await expectScrollAt1200();

      // expect: Menu remains visible with top about 70 px and no page reload occurs.
      await expect(menu).toBeVisible();
      await expectMenuTop(70);
      expect(
        await page.evaluate(
          () => (window as unknown as { __noReloadMarker?: string }).__noReloadMarker,
        ),
      ).toBe('kept');
    });

    await test.step("Click 'Contact', then 'About', then 'Home' in #menu.", async () => {
      const clicks: Array<{ name: string; hash: string }> = [
        { name: 'Contact', hash: '#contact' },
        { name: 'About', hash: '#about' },
        { name: 'Home', hash: '#home' },
      ];
      for (const { name, hash } of clicks) {
        await menu.getByRole('link', { name, exact: true }).click();

        // expect: location.hash becomes '#contact', then '#about', then '#home' respectively.
        await expect.poll(() => page.evaluate(() => location.hash)).toBe(hash);

        // expect: After each click window.scrollY stays about 1200 and the menu stays visible at top about 70 px.
        await expectScrollAt1200();
        await expect(menu).toBeVisible();
        await expectMenuTop(70);

        // expect: Each link remains fully visible and clickable.
        await expectAllLinksClickable();
        expect(
          await page.evaluate(
            () => (window as unknown as { __noReloadMarker?: string }).__noReloadMarker,
          ),
        ).toBe('kept');
      }

      await expect(heading).not.toBeInViewport();
    });
  });
});
