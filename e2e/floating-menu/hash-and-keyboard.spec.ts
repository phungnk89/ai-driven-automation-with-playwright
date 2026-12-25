// spec: specs/floating-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Floating menu behavior', () => {
  test('Direct hash URL and keyboard activation', async ({ page }) => {
    const menu = page.locator('#menu');
    const aboutLink = page.locator("#menu a[href='#about']");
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

    await test.step('Navigate directly to https://the-internet.herokuapp.com/floating_menu#about.', async () => {
      await page.goto('/floating_menu#about');

      // expect: location.hash is '#about' and window.scrollY is 0.
      expect(await page.evaluate(() => location.hash)).toBe('#about');
      expect(await page.evaluate(() => window.scrollY)).toBe(0);

      // expect: Heading 'Floating Menu' is visible and #menu is at its initial position (top about 99 px).
      await expect(heading).toBeVisible();
      await expectMenuTop(99, 5);
    });

    await test.step("Scroll to y=1200, focus the About link (#menu a[href='#about']) and press Enter.", async () => {
      await page.evaluate(() => {
        window.scrollTo(0, 1200);
        (window as unknown as { __aboutClicks: number }).__aboutClicks = 0;
        const link = document.querySelector("#menu a[href='#about']");
        link?.addEventListener('click', () => {
          (window as unknown as { __aboutClicks: number }).__aboutClicks += 1;
        });
      });
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(1200);
      await expectMenuTop(70);

      await aboutLink.focus();
      await expect(aboutLink).toBeFocused();
      await page.keyboard.press('Enter');

      // expect: location.hash becomes '#about'.
      await expect.poll(() => page.evaluate(() => location.hash)).toBe('#about');

      // expect: window.scrollY remains about 1200 and the menu stays pinned at top about 70 px.
      await expect
        .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - 1200), {
          timeout: 5000,
        })
        .toBeLessThanOrEqual(3);
      await expect(menu).toBeVisible();
      await expectMenuTop(70);

      // expect: Focus was accepted by the link and activation worked from the keyboard.
      await expect(aboutLink).toBeFocused();
      expect(
        await page.evaluate(() => (window as unknown as { __aboutClicks?: number }).__aboutClicks),
      ).toBe(1);
    });
  });
});
