// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Swipe', () => {
  test('Mouse swipes right and left report direction and pointer type', async ({ page }) => {
    let centerY: number;
    let centerX: number;

    await test.step('Navigate to /pointer_events, scroll #swipe-area into view, and re-read its bounding box.', async () => {
      await page.goto('/pointer_events');
      const area = page.locator('#swipe-area');
      await area.scrollIntoViewIfNeeded();
      const box = await area.boundingBox();
      if (!box) throw new Error('Swipe area has no bounding box');

      // expect: #swipe-result is No swipe yet.
      await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');

      centerY = Math.round(box.y + box.height / 2);
      centerX = Math.round(box.x + box.width / 2);
    });

    await test.step('Press at (centerX - 50, centerY), move to (centerX + 50, centerY) in 10 steps, and release.', async () => {
      await page.mouse.move(centerX - 50, centerY);
      await page.mouse.down();
      await page.mouse.move(centerX + 50, centerY, { steps: 10 });
      await page.mouse.up();

      // expect: #swipe-result is Swiped right (mouse).
      await expect(page.locator('#swipe-result')).toHaveText('Swiped right (mouse)');
    });

    await test.step('Press at (centerX + 60, centerY), move to (centerX - 60, centerY) in 10 steps, and release.', async () => {
      await page.mouse.move(centerX + 60, centerY);
      await page.mouse.down();
      await page.mouse.move(centerX - 60, centerY, { steps: 10 });
      await page.mouse.up();

      // expect: #swipe-result is Swiped left (mouse).
      await expect(page.locator('#swipe-result')).toHaveText('Swiped left (mouse)');
    });
  });
});
