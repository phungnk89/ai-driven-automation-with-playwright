// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Swipe', () => {
  test('Swipe threshold boundary at 49 versus 50 pixels', async ({ page }) => {
    let centerX: number;
    let y: number;
    let result: import('@playwright/test').Locator;
    async function swipe(startX: number, endX: number) {
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 10 });
      await page.mouse.up();
    }

    await test.step('Navigate to /pointer_events, scroll #swipe-area into view, and re-read its box.', async () => {
      await page.goto('/pointer_events');
      const area = page.locator('#swipe-area');
      await area.scrollIntoViewIfNeeded();
      const box = await area.boundingBox();
      if (!box) throw new Error('Swipe area has no bounding box');

      // expect: #swipe-result is No swipe yet.
      await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');

      y = Math.round(box.y + box.height / 2);
      centerX = Math.round(box.x + box.width / 2);
      result = page.locator('#swipe-result');
    });

    await test.step('Perform a 30px right mouse swipe (press, move 30px right, release).', async () => {
      await swipe(centerX - 15, centerX + 15);

      // expect: #swipe-result is Too short to be a swipe.
      await expect(result).toHaveText('Too short to be a swipe');
    });

    await test.step('Perform a 49px right mouse swipe.', async () => {
      await swipe(centerX - 25, centerX + 24);

      // expect: #swipe-result remains Too short to be a swipe.
      await expect(result).toHaveText('Too short to be a swipe');
    });

    await test.step('Perform a 50px right mouse swipe.', async () => {
      await swipe(centerX - 25, centerX + 25);

      // expect: #swipe-result is Swiped right (mouse) (50px is inclusive).
      await expect(result).toHaveText('Swiped right (mouse)');
    });

    await test.step('Perform a 49px left mouse swipe, then a 50px left mouse swipe.', async () => {
      await swipe(centerX + 25, centerX - 24);

      // expect: After the 49px swipe #swipe-result is Too short to be a swipe.
      await expect(result).toHaveText('Too short to be a swipe');

      await swipe(centerX + 25, centerX - 25);

      // expect: After the 50px left swipe #swipe-result is Swiped left (mouse).
      await expect(result).toHaveText('Swiped left (mouse)');
    });
  });
});
