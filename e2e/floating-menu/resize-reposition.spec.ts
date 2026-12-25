// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Resizing the desktop viewport keeps the menu usable', async ({ page }) => {
    const menu = page.locator('#menu');
    const links = menu.locator('a');

    const expectMenuTop = async (expected: number, tolerance = 5) => {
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
    const expectMenuX = async (expected: number, tolerance = 15) => {
      await expect
        .poll(
          async () => {
            const box = await menu.boundingBox();
            return box ? Math.abs(box.x - expected) : Number.POSITIVE_INFINITY;
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(tolerance);
    };
    const expectLinksInsideViewport = async (width: number, height: number) => {
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
        expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      }
    };

    await test.step('Navigate to /floating_menu at 1280x720, scroll to y=1225 and verify the menu is pinned.', async () => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto('/floating_menu');
      await page.evaluate(() => window.scrollTo(0, 1225));
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1225);

      // expect: #menu is visible at top about 70 px with x about 440.
      await expect(menu).toBeVisible();
      await expectMenuTop(70);
      await expectMenuX(440);
    });

    await test.step('Resize the viewport to 800x600 (page.setViewportSize) and wait for stickyfloat resize handling.', async () => {
      await page.setViewportSize({ width: 800, height: 600 });

      // expect: #menu remains visible and all four links are fully inside the viewport.
      await expect(menu).toBeVisible();

      // expect: Menu x repositions to about 240 px (left 30% of 800) and its top stays about 70 px.
      // Wait for stickyfloat's resize handler to reposition the menu before checking link bounds.
      await expectMenuX(240);
      await expectMenuTop(70);
      await expectLinksInsideViewport(800, 600);

      // expect: document.documentElement.scrollWidth equals 800 (no horizontal overflow).
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(800);
    });

    await test.step('Scroll to y=2500 and then back to y=0.', async () => {
      await page.evaluate(() => window.scrollTo(0, 2500));
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(2500);

      // expect: At y=2500 the menu is still pinned at top about 70 px and x about 240 px.
      await expectMenuTop(70);
      await expectMenuX(240);
      await expect(menu).toBeInViewport();

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

      // expect: At y=0 the menu returns to its natural top position (about 99 px) and remains fully visible.
      await expectMenuTop(99, 5);
      await expect(menu).toBeVisible();
      await expectLinksInsideViewport(800, 600);
    });
  });
});
