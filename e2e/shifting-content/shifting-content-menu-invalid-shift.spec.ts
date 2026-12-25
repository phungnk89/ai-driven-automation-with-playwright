// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { MENU_TEXTS } from '../../utils/shiftingContent';

test.describe('Shifting Content', () => {
  test('Menu zero, negative, and non-numeric pixel_shift values produce no shift', async ({
    page,
    context,
  }) => {
    const menuLinks = page.locator('#content ul li a');
    const gallery = menuLinks.nth(4);
    const leftOfGallery = () => gallery.evaluate((el) => getComputedStyle(el).left);
    const galleryX = () => gallery.evaluate((el) => el.getBoundingClientRect().x);

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=0.', async () => {
      await page.goto('/shifting_content/menu?pixel_shift=0');

      // expect: Gallery link has class shift and computed left is '0px'; record its x coordinate.
      await expect(menuLinks).toHaveCount(5);
      await expect(gallery).toHaveClass(/\bshift\b/);
      await expect.poll(leftOfGallery).toBe('0px');
      const zeroX = await galleryX();

      // expect: Reloading twice keeps computed left at '0px' and the Gallery x coordinate unchanged.
      for (let i = 0; i < 2; i++) {
        await page.reload();
        await expect.poll(leftOfGallery).toBe('0px');
        expect(Math.abs((await galleryX()) - zeroX)).toBeLessThanOrEqual(1);
      }
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=-50.', async () => {
      await page.goto('/shifting_content/menu?pixel_shift=-50');

      // expect: Heading 'Shifting Content: Menu Element' is visible and Gallery computes left: 0px.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
      ).toBeVisible();
      await expect.poll(leftOfGallery).toBe('0px');
      const negativeX = await galleryX();

      // expect: Reloading twice keeps computed left at '0px' and the Gallery x coordinate unchanged.
      for (let i = 0; i < 2; i++) {
        await page.reload();
        await expect.poll(leftOfGallery).toBe('0px');
        expect(Math.abs((await galleryX()) - negativeX)).toBeLessThanOrEqual(1);
      }
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=abc.', async () => {
      await page.goto('/shifting_content/menu?pixel_shift=abc');

      // expect: Gallery computes left: 0px.
      await expect.poll(leftOfGallery).toBe('0px');
      const abcX = await galleryX();

      // expect: Reloading twice keeps computed left at '0px' and all five menu links remain present.
      for (let i = 0; i < 2; i++) {
        await page.reload();
        await expect.poll(leftOfGallery).toBe('0px');
        expect(Math.abs((await galleryX()) - abcX)).toBeLessThanOrEqual(1);
        await expect(menuLinks).toHaveCount(5);
        await expect(menuLinks).toHaveText(MENU_TEXTS);
      }
    });

    await test.step('Control: navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=25.', async () => {
      // Reset the session so this control navigation is a fresh first load as specified.
      await context.clearCookies();
      await page.goto('/shifting_content/menu?pixel_shift=25');

      // expect: On the first load Gallery computes left: 0px; after a reload it computes left: -25px (equivalent to the default distance).
      await expect.poll(leftOfGallery).toBe('0px');
      await page.reload();
      await expect.poll(leftOfGallery).toBe('-25px');
    });
  });
});
