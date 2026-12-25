// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Nested frames', () => {
  test("Reading each nested frame's content by frame name", async ({ page }) => {
    let left: import('@playwright/test').Frame | null;
    let middle: import('@playwright/test').Frame;

    await test.step('Navigate to /nested_frames and wait for the frameset and child frames to load.', async () => {
      await page.goto('/nested_frames');
      await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

      // expect: page.frame({ name: 'frame-left' }) is available.
      left = page.frame({ name: 'frame-left' });
      expect(left).not.toBeNull();
    });

    await test.step('Read the body text of the left, middle, right and bottom frames.', async () => {
      middle = page.frame({ name: 'frame-middle' })!;
      const right = page.frame({ name: 'frame-right' })!;
      const bottom = page.frame({ name: 'frame-bottom' })!;

      // expect: frame-left body text (trimmed) is 'LEFT'.
      expect((await left!.locator('body').innerText()).trim()).toBe('LEFT');

      // expect: frame-middle #content text is 'MIDDLE' and its body HTML is '<div id="content">MIDDLE</div>'.
      await expect(middle.locator('#content')).toHaveText('MIDDLE');
      expect((await middle.locator('body').innerHTML()).trim()).toBe(
        '<div id="content">MIDDLE</div>',
      );

      // expect: frame-right body text is 'RIGHT'.
      expect((await right.locator('body').innerText()).trim()).toBe('RIGHT');

      // expect: frame-bottom body text is 'BOTTOM'.
      expect((await bottom.locator('body').innerText()).trim()).toBe('BOTTOM');
    });

    await test.step('Confirm the frames are same-origin from the main document.', async () => {
      // expect: Evaluating document.querySelector('frame[name=frame-top]').contentDocument.querySelector('frame[name=frame-middle]').contentDocument.getElementById('content').textContent in the main frame returns 'MIDDLE'.
      const content = await page.evaluate(() => {
        const top = document.querySelector('frame[name=frame-top]') as HTMLFrameElement;
        const middle = top.contentDocument!.querySelector(
          'frame[name=frame-middle]',
        ) as HTMLFrameElement;
        return (middle.contentDocument!.getElementById('content') as HTMLElement).textContent;
      });
      expect(content).toBe('MIDDLE');
    });
  });
});
