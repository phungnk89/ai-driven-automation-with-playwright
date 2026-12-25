// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Menu stays visible at maximum scroll and restores at top', async ({ page }) => {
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

    await test.step('Navigate to /floating_menu and scroll to the very bottom (window.scrollTo(0, document.documentElement.scrollHeight)).', async () => {
      await page.goto('/floating_menu');
      const maxScroll = await page.evaluate(() => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        return document.documentElement.scrollHeight - window.innerHeight;
      });

      // expect: window.scrollY equals the maximum scroll offset (scrollHeight - innerHeight, about 4685 at 1280x720).
      await expect
        .poll(
          async () => {
            const scrollY = await page.evaluate(() => window.scrollY);
            return Math.abs(scrollY - maxScroll);
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(2);
      expect(maxScroll).toBeGreaterThan(4000);

      // expect: #menu remains fully in the viewport with top about 70 px and inline style top about 4655.6 px.
      await expect(menu).toBeInViewport();
      await expectMenuTop(70);
      const box = await menu.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
      expect(box!.y + box!.height).toBeLessThanOrEqual(720);
      await expect
        .poll(
          async () => {
            const result = await menu.evaluate((el) => ({
              top: parseFloat((el as HTMLElement).style.top),
              scrollY: window.scrollY,
            }));
            return Math.abs(result.top - (result.scrollY - 29.4));
          },
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(3);
      // Document height varies across loads because the longer lorem ipsum paragraphs are randomized,
      // so derive the expected pinned top from the actual maximum scroll offset (scrollY - 29.4).
      await expect
        .poll(
          async () =>
            Math.abs(
              parseFloat(await menu.evaluate((el) => (el as HTMLElement).style.top)) -
                (maxScroll - 29.4),
            ),
          { timeout: 5000 },
        )
        .toBeLessThanOrEqual(3);

      // expect: All four links are still visible and the footer 'Elemental Selenium' and 'Sauce Labs' links are in the document.
      for (let i = 0; i < 4; i++) {
        await expect(links.nth(i)).toBeVisible();
        await expect(links.nth(i)).toBeInViewport();
      }
      const footer = page.locator('#page-footer');
      await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
      await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
    });

    await test.step('Scroll back to y=0 and wait for repositioning.', async () => {
      await page.evaluate(() => window.scrollTo(0, 0));

      // expect: window.scrollY is 0.
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);

      // expect: #menu inline style top resets to '0px' and its bounding box top returns to about 99 px.
      await expect
        .poll(() => menu.evaluate((el) => (el as HTMLElement).style.top), { timeout: 5000 })
        .toBe('0px');
      await expectMenuTop(99, 5);

      // expect: Menu heading 'Floating Menu' is visible again.
      await expect(heading).toBeVisible();
      await expect(heading).toBeInViewport();
    });
  });
});
