// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Swipe', () => {
  test('Swipe edge cases: start location, vertical movement and release outside', async ({
    page,
  }) => {
    let box: { x: number; y: number; width: number; height: number };
    let result: import('@playwright/test').Locator;
    let centerX: number;
    let centerY: number;

    await test.step('Navigate to /pointer_events and scroll #swipe-area into view; read its box.', async () => {
      await page.goto('/pointer_events');
      const area = page.locator('#swipe-area');
      await area.scrollIntoViewIfNeeded();
      box = (await area.boundingBox())!;
      if (!box) throw new Error('Swipe area has no bounding box');

      // expect: #swipe-result is No swipe yet.
      result = page.locator('#swipe-result');
      await expect(result).toHaveText('No swipe yet');

      centerX = Math.round(box.x + box.width / 2);
      centerY = Math.round(box.y + box.height / 2);
    });

    await test.step('Press the mouse at (swipeBox.x - 30, centerY) (outside the area), drag into the area by moving 100px right, and release.', async () => {
      const outsideStartX = Math.round(box.x - 30);
      await page.mouse.move(outsideStartX, centerY);
      await page.mouse.down();
      await page.mouse.move(outsideStartX + 100, centerY, { steps: 10 });
      await page.mouse.up();

      // expect: #swipe-result remains No swipe yet because the pointerdown did not occur on the swipe area.
      await expect(result).toHaveText('No swipe yet');
    });

    await test.step('Press inside the area at (centerX, centerY), move straight down 40px at the same x, and release.', async () => {
      await page.mouse.move(centerX, centerY);
      await page.mouse.down();
      await page.mouse.move(centerX, centerY + 40, { steps: 10 });
      await page.mouse.up();

      // expect: #swipe-result is Too short to be a swipe (zero horizontal distance).
      await expect(result).toHaveText('Too short to be a swipe');
    });

    await test.step('Press inside near the left edge at (swipeBox.x + 80, centerY), move 120px left to outside the area, and release.', async () => {
      const nearLeftX = Math.round(box.x + 80);
      await page.mouse.move(nearLeftX, centerY);
      await page.mouse.down();
      await page.mouse.move(nearLeftX - 120, centerY, { steps: 10 });
      await page.mouse.up();

      // expect: #swipe-result is Swiped left (mouse) (pointer capture keeps the gesture).
      await expect(result).toHaveText('Swiped left (mouse)');
    });

    await test.step('Move the mouse elsewhere and release without pressing.', async () => {
      await page.mouse.move(centerX + 10, centerY + 60);
      await page.mouse.up();

      // expect: #swipe-result stays Swiped left (mouse).
      await expect(result).toHaveText('Swiped left (mouse)');
    });
  });
});
