// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Nested frames', () => {
  test('Nested frameset structure and frame inventory', async ({ page }) => {
    let topFrame: import('@playwright/test').Frame | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/nested_frames and wait for the frames to load.', async () => {
      await page.goto('/nested_frames');
      await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

      // expect: Page title is '' (empty) and URL ends with /nested_frames.
      await expect(page).toHaveTitle('');
      await expect(page).toHaveURL(/\/nested_frames$/);

      // expect: The main document contains a frameset with rows '50%,50%' and document.body.tagName is 'FRAMESET'.
      const mainStructure = await page.evaluate(() => ({
        bodyTag: document.body.tagName,
        rows: document.querySelector('frameset')?.getAttribute('rows'),
        frames: Array.from(document.querySelectorAll('frameset > frame')).map((frame) => ({
          name: frame.getAttribute('name'),
          src: frame.getAttribute('src'),
          scrolling: frame.getAttribute('scrolling'),
        })),
        windowFrames: window.frames.length,
      }));
      expect(mainStructure.bodyTag).toBe('FRAMESET');
      expect(mainStructure.rows).toBe('50%,50%');

      // expect: The main frameset has exactly two frame children: frame-top with src '/frame_top' and scrolling 'no', and frame-bottom with src '/frame_bottom' and scrolling 'no'.
      expect(mainStructure.frames).toEqual([
        { name: 'frame-top', src: '/frame_top', scrolling: 'no' },
        { name: 'frame-bottom', src: '/frame_bottom', scrolling: 'no' },
      ]);

      // expect: window.frames.length in the main document is 2.
      expect(mainStructure.windowFrames).toBe(2);
    });

    await test.step("Inspect the top frame's document.", async () => {
      topFrame = page.frame({ name: 'frame-top' });
      expect(topFrame).not.toBeNull();
      const topStructure = await topFrame!.evaluate(() => ({
        bodyTag: document.body.tagName,
        cols: document.querySelector('frameset')?.getAttribute('cols'),
        frames: Array.from(document.querySelectorAll('frameset > frame')).map((frame) => ({
          name: frame.getAttribute('name'),
          src: frame.getAttribute('src'),
        })),
      }));

      // expect: frame-top's document contains a frameset with cols '33%,33%,33%' and three frame children in order: frame-left (/frame_left), frame-middle (/frame_middle), frame-right (/frame_right).
      expect(topStructure.bodyTag).toBe('FRAMESET');
      expect(topStructure.cols).toBe('33%,33%,33%');
      expect(topStructure.frames).toEqual([
        { name: 'frame-left', src: '/frame_left' },
        { name: 'frame-middle', src: '/frame_middle' },
        { name: 'frame-right', src: '/frame_right' },
      ]);

      // expect: page.frame({ name: 'frame-top' }).locator('frame').count() is 3.
      await expect(page.frame({ name: 'frame-top' })!.locator('frame')).toHaveCount(3);
    });

    await test.step("Inspect Playwright's frame list.", async () => {
      // expect: page.frames() has length 6 in order: '', 'frame-top', 'frame-bottom', 'frame-left', 'frame-middle', 'frame-right'.
      const frames = page.frames();
      expect(frames.map((frame) => frame.name())).toEqual([
        '',
        'frame-top',
        'frame-bottom',
        'frame-left',
        'frame-middle',
        'frame-right',
      ]);

      // expect: frame-top and frame-bottom have the main frame as parent; frame-left, frame-middle and frame-right have frame-top as parent.
      const mainFrame = page.mainFrame();
      const bottomFrame = page.frame({ name: 'frame-bottom' })!;
      const leftFrame = page.frame({ name: 'frame-left' })!;
      const middleFrame = page.frame({ name: 'frame-middle' })!;
      const rightFrame = page.frame({ name: 'frame-right' })!;
      expect(topFrame!.parentFrame()).toBe(mainFrame);
      expect(bottomFrame.parentFrame()).toBe(mainFrame);
      expect(leftFrame.parentFrame()).toBe(topFrame);
      expect(middleFrame.parentFrame()).toBe(topFrame);
      expect(rightFrame.parentFrame()).toBe(topFrame);

      // expect: URLs are /nested_frames (main), /frame_top, /frame_bottom, /frame_left, /frame_middle and /frame_right respectively.
      expect(frames.map((frame) => frame.url())).toEqual([
        fullUrl('/nested_frames'),
        fullUrl('/frame_top'),
        fullUrl('/frame_bottom'),
        fullUrl('/frame_left'),
        fullUrl('/frame_middle'),
        fullUrl('/frame_right'),
      ]);

      // expect: Neither the main frameset document nor frame-top's frameset document exposes readable body text (locating 'body' and reading innerText times out).
      await expect(page.locator('body').innerText({ timeout: 1000 })).rejects.toThrow();
      await expect(topFrame!.locator('body').innerText({ timeout: 1000 })).rejects.toThrow();
    });
  });
});
