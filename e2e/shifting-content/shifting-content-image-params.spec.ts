// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { waitForLoadedImage } from '../../utils/shiftingContent';

const SIMPLE_SRC = '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg';

test.describe('Shifting Content', () => {
  test('Image query parameters: pixel_shift, mode, image_type=simple, and invalid values', async ({
    page,
    context,
  }) => {
    const img = page.locator('.example img');
    const left = () => img.evaluate((el) => getComputedStyle(el).left);
    const xCoord = () => img.evaluate((el) => el.getBoundingClientRect().x);

    await test.step('In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=100, wait for th...', async () => {
      await page.goto('/shifting_content/image?pixel_shift=100');
      await waitForLoadedImage(img, 200, 200);

      // expect: Image is /img/avatar.jpg with computed left '0px' on the first load.
      await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
      await expect.poll(left).toBe('0px');
      const firstX = await xCoord();

      // expect: After a reload, image computes left: -100px and its x coordinate is roughly 100px less (allow ±1px rounding); a further reload returns it to '0px'.
      await page.reload();
      await waitForLoadedImage(img, 200, 200);
      await expect.poll(left).toBe('-100px');
      expect(Math.abs(firstX - (await xCoord()) - 100)).toBeLessThanOrEqual(1);
      await page.reload();
      await waitForLoadedImage(img, 200, 200);
      await expect.poll(left).toBe('0px');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple and wait for the image.', async () => {
      // Reset the session so the simple-image checks start from a fresh first load.
      await context.clearCookies();
      await page.goto('/shifting_content/image?image_type=simple');
      await waitForLoadedImage(img);

      // expect: Image src becomes '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg' with natural size 267×269.
      await expect(img).toHaveAttribute('src', SIMPLE_SRC);
      await waitForLoadedImage(img, 267, 269);

      // expect: Image still has class shift; first load computes left: 0px, and after reload computes left: -25px.
      await expect(img).toHaveClass(/\bshift\b/);
      await expect.poll(left).toBe('0px');
      await page.reload();
      await waitForLoadedImage(img, 267, 269);
      await expect.poll(left).toBe('-25px');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple&pixel_shift=100, wait for the...', async () => {
      await page.goto('/shifting_content/image?image_type=simple&pixel_shift=100');
      await waitForLoadedImage(img, 267, 269);
      for (let i = 0; i < 4; i++) {
        if (i > 0) {
          await page.reload();
          await waitForLoadedImage(img, 267, 269);
        }

        // expect: Image src is the simple-image URL and computed left is either '0px' or '-100px' on each load.
        await expect(img).toHaveAttribute('src', SIMPLE_SRC);
        expect(['0px', '-100px']).toContain(await left());
      }
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=abc and check three consecutive loads.', async () => {
      await page.goto('/shifting_content/image?pixel_shift=abc');
      await waitForLoadedImage(img, 200, 200);
      for (let i = 0; i < 3; i++) {
        if (i > 0) {
          await page.reload();
          await waitForLoadedImage(img, 200, 200);
        }

        // expect: Image computes left: 0px on all three loads and remains the default '/img/avatar.jpg' image.
        await expect.poll(left).toBe('0px');
        await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
      }
    });
  });
});
