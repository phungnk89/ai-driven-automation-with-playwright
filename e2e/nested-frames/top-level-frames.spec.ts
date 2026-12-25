// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Frameset structure and frame content', () => {
  test('Top-level frames expose the expected child structure', async ({ page }) => {
    let frameTop: import('@playwright/test').Frame | null;
    let frameBottom: import('@playwright/test').Frame | null;

    await test.step("Navigate to /nested_frames and resolve `page.frame({ name: 'frame-top' })` and `page.frame({ name: 'frame-bottom' })`.", async () => {
      await page.goto('/nested_frames');
      frameTop = page.frame({ name: 'frame-top' });
      frameBottom = page.frame({ name: 'frame-bottom' });

      // expect: Both frames resolve to non-null frames.
      expect(frameTop).not.toBeNull();
      expect(frameBottom).not.toBeNull();

      // expect: `frame-top` has exactly 3 child frames named `frame-left`, `frame-middle`, and `frame-right` in that order.
      expect(frameTop!.childFrames().map((frame) => frame.name())).toEqual([
        'frame-left',
        'frame-middle',
        'frame-right',
      ]);

      // expect: `frame-bottom` has zero child frames.
      expect(frameBottom!.childFrames()).toHaveLength(0);
    });

    await test.step('Inspect the documents of `frame-top` and `frame-bottom`.', async () => {
      // expect: `frame-top` has no `<body>` element.
      await expect(frameTop!.locator('body')).toHaveCount(0);

      // expect: `frame-bottom` has url `https://the-internet.herokuapp.com/frame_bottom`.
      expect(frameBottom!.url()).toBe(fullUrl('/frame_bottom'));

      // expect: Locating `body` in `frame-bottom` yields the text `BOTTOM`.
      await expect(frameBottom!.locator('body')).toHaveText('BOTTOM');
    });
  });
});
