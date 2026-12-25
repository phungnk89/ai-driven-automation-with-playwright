// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Real mouse wheel scrolling keeps the menu floating', async ({ page }) => {
    const menu = page.locator('#menu');
    const links = menu.locator('a');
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
    const expectLinksInViewport = async () => {
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        await expect(link).toBeInViewport();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
        expect(box!.y + box!.height).toBeLessThanOrEqual(720);
      }
    };

    await test.step('Navigate to /floating_menu and move the mouse over the page content, then call page.mouse.wheel(0, 1200).', async () => {
      await page.goto('/floating_menu');
      await page.mouse.move(640, 400);
      await page.mouse.wheel(0, 1200);

      // expect: window.scrollY becomes greater than 1000.
      await expect
        .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
        .toBeGreaterThan(1000);

      // expect: #menu remains visible and its top is about 70 px from the viewport top.
      await expect(menu).toBeVisible();
      await expect(menu).toBeInViewport();
      await expectMenuTop(70);

      // expect: All four menu links are still visible within the viewport.
      await expectLinksInViewport();
    });

    await test.step('Wheel back up (page.mouse.wheel(0, -1500)) and wait for scroll to settle.', async () => {
      await page.mouse.wheel(0, -1500);

      // expect: window.scrollY returns to 0.
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

      // expect: Menu top returns to about 99 px and inline style top is '0px'.
      await expectMenuTop(99, 5);
      await expect
        .poll(() => menu.evaluate((el) => (el as HTMLElement).style.top), { timeout: 5000 })
        .toBe('0px');
    });
  });
});
