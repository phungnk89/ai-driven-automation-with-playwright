// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Swipe', () => {
  test('Swipe edge cases: start location, vertical movement and release outside', async ({
    page,
  }) => {
    // 1. Navigate to /pointer_events and scroll #swipe-area into view; read its box.
    await page.goto('/pointer_events');
    const area = page.locator('#swipe-area');
    await area.scrollIntoViewIfNeeded();
    const box = await area.boundingBox();
    if (!box) throw new Error('Swipe area has no bounding box');

    // expect: #swipe-result is No swipe yet.
    const result = page.locator('#swipe-result');
    await expect(result).toHaveText('No swipe yet');

    const centerX = Math.round(box.x + box.width / 2);
    const centerY = Math.round(box.y + box.height / 2);

    // 2. Press the mouse at (swipeBox.x - 30, centerY) (outside the area), drag into the area by moving 100px right, and release.
    const outsideStartX = Math.round(box.x - 30);
    await page.mouse.move(outsideStartX, centerY);
    await page.mouse.down();
    await page.mouse.move(outsideStartX + 100, centerY, { steps: 10 });
    await page.mouse.up();

    // expect: #swipe-result remains No swipe yet because the pointerdown did not occur on the swipe area.
    await expect(result).toHaveText('No swipe yet');

    // 3. Press inside the area at (centerX, centerY), move straight down 40px at the same x, and release.
    await page.mouse.move(centerX, centerY);
    await page.mouse.down();
    await page.mouse.move(centerX, centerY + 40, { steps: 10 });
    await page.mouse.up();

    // expect: #swipe-result is Too short to be a swipe (zero horizontal distance).
    await expect(result).toHaveText('Too short to be a swipe');

    // 4. Press inside near the left edge at (swipeBox.x + 80, centerY), move 120px left to outside the area, and release.
    const nearLeftX = Math.round(box.x + 80);
    await page.mouse.move(nearLeftX, centerY);
    await page.mouse.down();
    await page.mouse.move(nearLeftX - 120, centerY, { steps: 10 });
    await page.mouse.up();

    // expect: #swipe-result is Swiped left (mouse) (pointer capture keeps the gesture).
    await expect(result).toHaveText('Swiped left (mouse)');

    // 5. Move the mouse elsewhere and release without pressing.
    await page.mouse.move(centerX + 10, centerY + 60);
    await page.mouse.up();

    // expect: #swipe-result stays Swiped left (mouse).
    await expect(result).toHaveText('Swiped left (mouse)');
  });
});
