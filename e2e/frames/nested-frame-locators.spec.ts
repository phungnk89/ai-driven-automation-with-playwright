// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Nested frames', () => {
  test('Reaching nested frames with frame locators', async ({ page }) => {
    let topFrame: import('@playwright/test').FrameLocator;

    await test.step('Navigate to /nested_frames and wait for the frames to load.', async () => {
      await page.goto('/nested_frames');
      await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

      // expect: The top-level frame named 'frame-top' is reachable through page.frameLocator('frame[name="frame-top"]').
      topFrame = page.frameLocator('frame[name="frame-top"]');
      await expect(topFrame.locator('frame')).toHaveCount(3);
      await expect(topFrame.locator('frameset')).toHaveAttribute('cols', '33%,33%,33%');
    });

    await test.step('Locate the nested child frames through frameLocator chains.', async () => {
      // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content') has text 'MIDDLE'.
      await expect(
        topFrame.frameLocator('frame[name="frame-middle"]').locator('#content'),
      ).toHaveText('MIDDLE');

      // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body') has text 'LEFT'.
      await expect(topFrame.frameLocator('frame[name="frame-left"]').locator('body')).toHaveText(
        'LEFT',
      );

      // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body') has text 'RIGHT'.
      await expect(topFrame.frameLocator('frame[name="frame-right"]').locator('body')).toHaveText(
        'RIGHT',
      );

      // expect: page.frameLocator('frame[name="frame-bottom"]').locator('body') has text 'BOTTOM'.
      await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toHaveText(
        'BOTTOM',
      );
    });
  });
});
