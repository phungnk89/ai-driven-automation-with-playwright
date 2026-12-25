// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frameset structure and frame content', () => {
  test('Direct navigation to /frame_top renders its three child frames', async ({ page }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_top.', async () => {
      const response = await page.goto('/frame_top');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: The document title is empty.
      expect(await page.title()).toBe('');

      // expect: `page.frames()` returns 4 frames (the main frameset document plus `frame-left`, `frame-middle`, `frame-right`).
      expect(page.frames()).toHaveLength(4);
    });

    await test.step('Inspect the child frames of this directly loaded frameset.', async () => {
      // expect: Child frame names are `frame-left`, `frame-middle`, and `frame-right`.
      expect(
        page
          .mainFrame()
          .childFrames()
          .map((frame) => frame.name()),
      ).toEqual(['frame-left', 'frame-middle', 'frame-right']);

      // expect: `frame-left` body text is `LEFT`, `frame-middle` `#content` text is `MIDDLE`, and `frame-right` body text is `RIGHT`.
      const frameLeft = page.frame({ name: 'frame-left' });
      const frameMiddle = page.frame({ name: 'frame-middle' });
      const frameRight = page.frame({ name: 'frame-right' });
      expect(frameLeft).not.toBeNull();
      expect(frameMiddle).not.toBeNull();
      expect(frameRight).not.toBeNull();
      await expect(frameLeft!.locator('body')).toHaveText('LEFT');
      await expect(frameMiddle!.locator('#content')).toHaveText('MIDDLE');
      await expect(frameRight!.locator('body')).toHaveText('RIGHT');

      // expect: No frame named `frame-top` or `frame-bottom` exists on this page.
      expect(page.frame({ name: 'frame-top' })).toBeNull();
      expect(page.frame({ name: 'frame-bottom' })).toBeNull();
      expect(page.frames().map((frame) => frame.name())).not.toContain('frame-top');
      expect(page.frames().map((frame) => frame.name())).not.toContain('frame-bottom');
    });
  });
});
