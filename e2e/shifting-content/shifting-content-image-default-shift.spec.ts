// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { waitForLoadedImage } from '../../utils/shiftingContent';

test.describe('Shifting Content', () => {
  test('Image page structure and default alternating shift', async ({ page }) => {
    let img: import('@playwright/test').Locator;
    let firstX: number;

    await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/image (fresh session).', async () => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/shifting_content/image');

      // expect: Heading 'Shifting Content: Image' is visible.
      await expect(
        page.getByRole('heading', { name: 'Shifting Content: Image', level: 3 }),
      ).toBeVisible();

      // expect: Helper links point to /shifting_content/image?mode=random, ?pixel_shift=100, ?mode=random&pixel_shift=100, and ?image_type=simple.
      const helpers = page.locator('#content .example p a');
      await expect(helpers).toHaveCount(4);
      await expect(helpers).toHaveText(['click here', 'click here', 'click here', 'click here']);
      expect(await helpers.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/shifting_content/image?mode=random',
        '/shifting_content/image?pixel_shift=100',
        '/shifting_content/image?mode=random&pixel_shift=100',
        '/shifting_content/image?image_type=simple',
      ]);

      // expect: .example img exists with class shift, src '/img/avatar.jpg', empty alt text.
      img = page.locator('.example img');
      await expect(img).toHaveCount(1);
      await expect(img).toHaveClass(/\bshift\b/);
      await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
      expect(await img.evaluate((el) => el.getAttribute('alt') ?? '')).toBe('');
    });

    await test.step('Wait for the image to load and inspect it.', async () => {
      // expect: Image is visible and loaded (naturalWidth 200, naturalHeight 200, complete true).
      await waitForLoadedImage(img, 200, 200);
      await expect(img).toBeVisible();

      // expect: On this first load the image computes left: 0px with x coordinate X.
      await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      firstX = await img.evaluate((el) => el.getBoundingClientRect().x);
    });

    await test.step('Reload the page (wait for load each time).', async () => {
      await page.reload();

      // expect: Image computes left: -25px and its x coordinate is X minus 25.
      await waitForLoadedImage(img, 200, 200);
      await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('-25px');
      const secondX = await img.evaluate((el) => el.getBoundingClientRect().x);
      expect(Math.abs(firstX - secondX - 25)).toBeLessThanOrEqual(1);

      // expect: Image remains loaded at natural size 200×200.
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(200);
      expect(await img.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(200);
    });

    await test.step('Reload once more.', async () => {
      await page.reload();

      // expect: Image computes left: 0px and its x coordinate returns to X.
      await waitForLoadedImage(img, 200, 200);
      await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
      const thirdX = await img.evaluate((el) => el.getBoundingClientRect().x);
      expect(Math.abs(thirdX - firstX)).toBeLessThanOrEqual(1);
    });
  });
});
