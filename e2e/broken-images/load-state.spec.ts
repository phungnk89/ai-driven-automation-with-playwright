// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken and Loaded Image Behavior', () => {
  test('Two broken images fail to load while the avatar image loads', async ({ page }) => {
    await test.step("Navigate to https://the-internet.herokuapp.com/broken_images and wait for the page 'load' event.", async () => {
      await page.goto('/broken_images', { waitUntil: 'load' });
      const contentImages = page.locator('.example img');
      await expect(contentImages).toHaveCount(3);

      // expect: All three .example img elements report complete === true.
      for (let index = 0; index < 3; index++) {
        await expect(contentImages.nth(index)).toHaveJSProperty('complete', true);
      }
    });

    await test.step('Read naturalWidth and naturalHeight for each .example img element.', async () => {
      const brokenImage = page.locator('.example img[src="asdf.jpg"]');
      const secondBrokenImage = page.locator('.example img[src="hjkl.jpg"]');
      const avatarImage = page.locator('.example img[src="img/avatar-blank.jpg"]');

      // expect: img[src="asdf.jpg"] has naturalWidth 0 and naturalHeight 0.
      await expect
        .poll(() => brokenImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
      await expect
        .poll(() => brokenImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
        .toBe(0);

      // expect: img[src="hjkl.jpg"] has naturalWidth 0 and naturalHeight 0.
      await expect
        .poll(() => secondBrokenImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
      await expect
        .poll(() => secondBrokenImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
        .toBe(0);

      // expect: img[src="img/avatar-blank.jpg"] has naturalWidth 160 and naturalHeight 160 (naturalWidth greater than 0), proving it loaded successfully.
      await expect
        .poll(() => avatarImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(160);
      await expect
        .poll(() => avatarImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
        .toBe(160);
      expect(
        await avatarImage.evaluate((img) => (img as HTMLImageElement).naturalWidth),
      ).toBeGreaterThan(0);
    });
  });
});
