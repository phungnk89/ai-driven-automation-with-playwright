// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Narrow 375x667 viewport wraps the menu without horizontal overflow', async ({ page }) => {
    const menu = page.locator('#menu');
    const links = menu.locator('a');
    const expectLinksInsideViewport = async () => {
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(375);
        expect(box!.y + box!.height).toBeLessThanOrEqual(667);
      }
    };

    await test.step('Set viewport to 375x667, navigate to /floating_menu and inspect #menu.', async () => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/floating_menu');

      // expect: #menu renders as a ~261x84 px box near x≈113, y≈99 with the four links wrapping into two rows of two.
      await expect(menu).toBeVisible();
      const menuBox = await menu.boundingBox();
      expect(menuBox).not.toBeNull();
      expect(Math.abs(menuBox!.width - 261)).toBeLessThanOrEqual(10);
      expect(Math.abs(menuBox!.height - 84)).toBeLessThanOrEqual(6);
      expect(Math.abs(menuBox!.x - 113)).toBeLessThanOrEqual(10);
      expect(Math.abs(menuBox!.y - 99)).toBeLessThanOrEqual(5);
      const linkBoxes = await links.evaluateAll((els) =>
        els.map((el) => {
          const rect = el.getBoundingClientRect();
          return { top: rect.top, left: rect.left, text: el.textContent?.trim() };
        }),
      );
      expect(linkBoxes.map((item) => item.text)).toEqual(['Home', 'News', 'Contact', 'About']);
      const rowTops = Array.from(new Set(linkBoxes.map((item) => Math.round(item.top))));
      expect(rowTops).toHaveLength(2);
      expect(Math.abs(linkBoxes[0].top - linkBoxes[1].top)).toBeLessThanOrEqual(1);
      expect(Math.abs(linkBoxes[2].top - linkBoxes[3].top)).toBeLessThanOrEqual(1);
      expect(linkBoxes[2].top).toBeGreaterThan(linkBoxes[0].top);

      // expect: All four links (Home, News, Contact, About) are fully inside the 375 px viewport.
      await expectLinksInsideViewport();

      // expect: document.documentElement.scrollWidth is 375 (no horizontal overflow).
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    });

    await test.step("Scroll to y=1500, wait for repositioning, and click 'Contact'.", async () => {
      await page.evaluate(() => window.scrollTo(0, 1500));
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1500);

      // expect: After scrolling the menu stays visible with top about 71 px and all links still inside the viewport.
      await expect
        .poll(
          async () => {
            const box = await menu.boundingBox();
            return box ? Math.abs(box.y - 71) : Number.POSITIVE_INFINITY;
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(5);
      await expect(menu).toBeVisible();
      await expectLinksInsideViewport();

      await menu.getByRole('link', { name: 'Contact', exact: true }).click();

      // expect: Clicking Contact sets location.hash to '#contact' while window.scrollY stays about 1498 and the menu stays visible.
      await expect.poll(() => page.evaluate(() => location.hash)).toBe('#contact');
      await expect
        .poll(
          async () => {
            const scrollY = await page.evaluate(() => window.scrollY);
            return Math.abs(scrollY - 1500);
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(5);
      await expect(menu).toBeVisible();
      await expect(menu).toBeInViewport();
      await expect
        .poll(
          async () => {
            const box = await menu.boundingBox();
            return box ? Math.abs(box.y - 71) : Number.POSITIVE_INFINITY;
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(5);
      await expectLinksInsideViewport();
    });
  });
});
