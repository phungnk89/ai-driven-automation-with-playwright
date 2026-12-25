// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Frameset structure and frame content', () => {
  test('Read the middle frame through its content element', async ({ page }) => {
    // 1. Navigate to /nested_frames and resolve `page.frame({ name: 'frame-middle' })`.
    await page.goto('/nested_frames');
    const frameMiddle = page.frame({ name: 'frame-middle' });
    const frameLeft = page.frame({ name: 'frame-left' });
    const frameRight = page.frame({ name: 'frame-right' });

    // expect: The frame URL is `https://the-internet.herokuapp.com/frame_middle`.
    expect(frameMiddle).not.toBeNull();
    expect(frameMiddle!.url()).toBe(fullUrl('/frame_middle'));

    // 2. Locate `#content` inside the middle frame.
    const content = frameMiddle!.locator('#content');

    // expect: Exactly one `#content` element is present and visible.
    await expect(content).toHaveCount(1);
    await expect(content).toBeVisible();

    // expect: The `#content` text is `MIDDLE`.
    await expect(content).toHaveText('MIDDLE');

    // expect: The middle frame body text is `MIDDLE`.
    await expect(frameMiddle!.locator('body')).toHaveText('MIDDLE');

    // expect: `frame-left` and `frame-right` do not contain `#content`.
    expect(frameLeft).not.toBeNull();
    expect(frameRight).not.toBeNull();
    await expect(frameLeft!.locator('#content')).toHaveCount(0);
    await expect(frameRight!.locator('#content')).toHaveCount(0);
  });
});
