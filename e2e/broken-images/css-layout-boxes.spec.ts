// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken and Loaded Image Behavior', () => {
  test('Broken images keep their 120x90 CSS layout boxes', async ({ page }) => {
    let firstBox: { x: number; y: number; width: number; height: number } | null;
    let secondBox: { x: number; y: number; width: number; height: number } | null;
    let avatarBox: { x: number; y: number; width: number; height: number } | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/broken_images and read the bounding boxes of the three .example img el...', async () => {
      await page.goto('/broken_images', { waitUntil: 'load' });
      const firstImage = page.locator('.example img[src="asdf.jpg"]');
      const secondImage = page.locator('.example img[src="hjkl.jpg"]');
      const avatarImage = page.locator('.example img[src="img/avatar-blank.jpg"]');
      await expect(page.locator('.example img')).toHaveCount(3);

      firstBox = await firstImage.boundingBox();
      secondBox = await secondImage.boundingBox();
      avatarBox = await avatarImage.boundingBox();
      expect(firstBox).not.toBeNull();
      expect(secondBox).not.toBeNull();
      expect(avatarBox).not.toBeNull();

      // expect: img[src="asdf.jpg"] has a bounding box of width 120 and height 90.
      expect(firstBox!.width).toBe(120);
      expect(firstBox!.height).toBe(90);

      // expect: img[src="hjkl.jpg"] has a bounding box of width 120 and height 90.
      expect(secondBox!.width).toBe(120);
      expect(secondBox!.height).toBe(90);

      // expect: img[src="img/avatar-blank.jpg"] has a bounding box of width 120 and height 90 (natural 160x160 scaled by the page CSS).
      expect(avatarBox!.width).toBe(120);
      expect(avatarBox!.height).toBe(90);
    });

    await test.step('Compare the vertical positions of the three images.', async () => {
      // expect: All three images share the same top coordinate and sit side by side on one row in DOM order (asdf.jpg left of hjkl.jpg, left of avatar-blank.jpg), each with a non-zero width and height.
      expect(secondBox!.y).toBeCloseTo(firstBox!.y, 1);
      expect(avatarBox!.y).toBeCloseTo(firstBox!.y, 1);
      expect(firstBox!.x).toBeLessThan(secondBox!.x);
      expect(secondBox!.x).toBeLessThan(avatarBox!.x);
      for (const box of [firstBox!, secondBox!, avatarBox!]) {
        expect(box.width).toBeGreaterThan(0);
        expect(box.height).toBeGreaterThan(0);
      }
    });
  });
});
