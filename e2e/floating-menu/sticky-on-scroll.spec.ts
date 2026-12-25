// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Menu stays pinned near viewport top while scrolling down', async ({ page }) => {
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

    let initialBox: { x: number; y: number; width: number; height: number } | null;
    let box: { x: number; y: number; width: number; height: number } | null;

    await test.step('Navigate to /floating_menu and record the menu bounding box at scrollY 0.', async () => {
      await page.goto('/floating_menu');
      initialBox = await menu.boundingBox();
      expect(initialBox).not.toBeNull();

      // expect: #menu is in viewport with top about 99 px at 1280x720.
      await expect(menu).toBeInViewport();
      expect(Math.abs(initialBox!.y - 99)).toBeLessThanOrEqual(4);
    });

    await test.step('Scroll to y=500 (window.scrollTo(0, 500)) and wait for stickyfloat to reposition.', async () => {
      await page.evaluate(() => window.scrollTo(0, 500));

      // expect: window.scrollY is 500.
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(500);

      // expect: #menu remains visible (toBeInViewport) and each link remains fully visible.
      await expect(menu).toBeInViewport();
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i);
        await expect(link).toBeVisible();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
        expect(box!.y + box!.height).toBeLessThanOrEqual(720);
      }

      // expect: Menu bounding box top is now about 70 px from the viewport top (not 99-500).
      await expectMenuTop(70);
      box = await menu.boundingBox();
      expect(box!.y).toBeGreaterThan(65);
      expect(box!.y).toBeLessThan(75);

      // expect: #menu inline style top is about 470.6 px (scrollY - ~29.4).
      await expect
        .poll(
          async () => {
            const top = await menu.evaluate((el) => (el as HTMLElement).style.top);
            return Math.abs(parseFloat(top) - 470.6);
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(3);
    });

    await test.step('Scroll to y=2000 and then y=4000, waiting briefly after each.', async () => {
      for (const y of [2000, 4000]) {
        await page.evaluate((targetY) => window.scrollTo(0, targetY), y);
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(y);

        // expect: Menu top stays about 70 px from the viewport top at both positions.
        await expectMenuTop(70);

        // expect: Menu x position stays about 440 px and heading 'Floating Menu' is scrolled out of view.
        box = await menu.boundingBox();
        expect(box).not.toBeNull();
        expect(Math.abs(box!.x - 440)).toBeLessThanOrEqual(15);
        expect(Math.abs(box!.x - initialBox!.x)).toBeLessThanOrEqual(3);
        await expect(heading).not.toBeInViewport();

        // expect: All four menu links remain clickable and visible.
        for (let i = 0; i < 4; i++) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          await expect(link).toBeInViewport();
          const linkBox = await link.boundingBox();
          expect(linkBox).not.toBeNull();
          expect(linkBox!.x).toBeGreaterThanOrEqual(0);
          expect(linkBox!.y).toBeGreaterThanOrEqual(0);
          expect(linkBox!.x + linkBox!.width).toBeLessThanOrEqual(1280);
          expect(linkBox!.y + linkBox!.height).toBeLessThanOrEqual(720);
        }
      }
    });
  });
});
