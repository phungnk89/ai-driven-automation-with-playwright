// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shifting Content', () => {
  test('Menu pixel_shift=100 changes the shift distance', async ({ page }) => {
    let menuLinks: import('@playwright/test').Locator;
    let gallery: import('@playwright/test').Locator;
    let firstXs: number[];

    await test.step('In a fresh session with viewport 1280x800, navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel...', async () => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/shifting_content/menu?pixel_shift=100');

      // expect: URL retains ?pixel_shift=100 and heading 'Shifting Content: Menu Element' is visible.
      await expect(page).toHaveURL('/shifting_content/menu?pixel_shift=100');
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
      ).toBeVisible();

      menuLinks = page.locator('#content ul li a');
      gallery = menuLinks.nth(4);

      // expect: The Gallery link has class shift and computes left: 0px on this first load.
      await expect(menuLinks).toHaveCount(5);
      await expect(gallery).toHaveClass(/\bshift\b/);
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      firstXs = await menuLinks.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().x));
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: Gallery link computes left: -100px and its x coordinate decreases by roughly 100px compared with the first load (allow ±1px rounding).
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('-100px');
      const secondXs = await menuLinks.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().x),
      );
      expect(Math.abs(firstXs[4] - secondXs[4] - 100)).toBeLessThanOrEqual(1);

      // expect: The other four menu links keep their original x coordinates.
      for (let i = 0; i < 4; i++) {
        expect(Math.abs(secondXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
      }
    });

    await test.step('Reload again.', async () => {
      await page.reload();

      // expect: Gallery link computes left: 0px, and the other four links are still unchanged.
      await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      const thirdXs = await menuLinks.evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect().x),
      );
      expect(Math.abs(thirdXs[4] - firstXs[4])).toBeLessThanOrEqual(1);
      for (let i = 0; i < 4; i++) {
        expect(Math.abs(thirdXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
      }
    });
  });
});
