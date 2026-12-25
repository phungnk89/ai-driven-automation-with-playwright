// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frameset structure and frame content', () => {
  test('The bottom frame is a sibling of frame-top, not its child', async ({ page }) => {
    await test.step('Navigate to /nested_frames.', async () => {
      await page.goto('/nested_frames');

      // expect: The page is loaded.
      await expect(page).toHaveURL(/\/nested_frames$/);
    });

    await test.step('Check the parent relationship of `frame-bottom` using the Frame API.', async () => {
      const bottom = page.frame({ name: 'frame-bottom' });
      const top = page.frame({ name: 'frame-top' });
      expect(bottom).not.toBeNull();
      expect(top).not.toBeNull();

      // expect: `page.frame({ name: 'frame-bottom' }).parentFrame()` is the main frame.
      expect(bottom!.parentFrame()).toBe(page.mainFrame());

      // expect: `page.frame({ name: 'frame-top' }).childFrames()` contains only `frame-left`, `frame-middle`, and `frame-right`, not `frame-bottom`.
      const topChildren = top!.childFrames().map((frame) => frame.name());
      expect(topChildren).toEqual(['frame-left', 'frame-middle', 'frame-right']);
      expect(topChildren).not.toContain('frame-bottom');
    });

    await test.step('Try to find the bottom frame inside `frame-top` with a frameLocator.', async () => {
      // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-bottom"]').locator('body').count()` is 0.
      await expect(
        page
          .frameLocator('frame[name="frame-top"]')
          .frameLocator('frame[name="frame-bottom"]')
          .locator('body'),
      ).toHaveCount(0);

      // expect: The bottom frame content is reachable directly from the main document via `page.frameLocator('frame[name="frame-bottom"]').locator('body')` as `BOTTOM`.
      await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toHaveText(
        'BOTTOM',
      );
    });
  });
});
