// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Frameset structure and frame content', () => {
  test('Initial frameset structure and frame inventory', async ({ page }) => {
    let frameTop: import('@playwright/test').Frame | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/nested_frames.', async () => {
      const response = await page.goto('/nested_frames');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: The document title is empty (`page.title()` is `""`).
      expect(await page.title()).toBe('');

      // expect: `page.frames()` returns 6 frames.
      const frames = page.frames();
      expect(frames).toHaveLength(6);
    });

    await test.step('Inspect the names, URLs and parents of all frames.', async () => {
      const mainFrame = page.mainFrame();
      frameTop = page.frame({ name: 'frame-top' });
      const frameBottom = page.frame({ name: 'frame-bottom' });
      const frameLeft = page.frame({ name: 'frame-left' });
      const frameMiddle = page.frame({ name: 'frame-middle' });
      const frameRight = page.frame({ name: 'frame-right' });

      // expect: The main frame has name `""` and URL `https://the-internet.herokuapp.com/nested_frames`.
      expect(mainFrame.name()).toBe('');
      expect(mainFrame.url()).toBe(fullUrl('/nested_frames'));

      // expect: `frame-top` has URL `https://the-internet.herokuapp.com/frame_top` and its parent is the main frame.
      expect(frameTop).not.toBeNull();
      expect(frameTop!.url()).toBe(fullUrl('/frame_top'));
      expect(frameTop!.parentFrame()).toBe(mainFrame);

      // expect: `frame-bottom` has URL `https://the-internet.herokuapp.com/frame_bottom` and its parent is the main frame.
      expect(frameBottom).not.toBeNull();
      expect(frameBottom!.url()).toBe(fullUrl('/frame_bottom'));
      expect(frameBottom!.parentFrame()).toBe(mainFrame);

      // expect: `frame-left`, `frame-middle`, and `frame-right` have URLs `/frame_left`, `/frame_middle`, and `/frame_right` and their parent is the `frame-top` frame.
      expect(frameLeft).not.toBeNull();
      expect(frameLeft!.url()).toBe(fullUrl('/frame_left'));
      expect(frameLeft!.parentFrame()).toBe(frameTop);
      expect(frameMiddle).not.toBeNull();
      expect(frameMiddle!.url()).toBe(fullUrl('/frame_middle'));
      expect(frameMiddle!.parentFrame()).toBe(frameTop);
      expect(frameRight).not.toBeNull();
      expect(frameRight!.url()).toBe(fullUrl('/frame_right'));
      expect(frameRight!.parentFrame()).toBe(frameTop);
    });

    await test.step('Count `<frame>` elements in the main document and in `frame-top`.', async () => {
      // expect: The main frame contains exactly 2 `<frame>` elements (`frame-top` and `frame-bottom`).
      const mainFrameEls = page.locator('frame');
      await expect(mainFrameEls).toHaveCount(2);
      expect(
        await mainFrameEls.evaluateAll((els) => els.map((el) => el.getAttribute('name'))),
      ).toEqual(['frame-top', 'frame-bottom']);

      // expect: The `frame-top` frame contains exactly 3 `<frame>` elements (`frame-left`, `frame-middle`, `frame-right`).
      const topFrameEls = frameTop!.locator('frame');
      await expect(topFrameEls).toHaveCount(3);
      expect(
        await topFrameEls.evaluateAll((els) => els.map((el) => el.getAttribute('name'))),
      ).toEqual(['frame-left', 'frame-middle', 'frame-right']);

      // expect: The main frame has no `<body>` element (`page.locator('body').count()` is 0).
      await expect(page.locator('body')).toHaveCount(0);
    });
  });
});
