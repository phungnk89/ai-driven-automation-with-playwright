// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Frameset structure and frame content', () => {
  test('Read the left and right frames', async ({ page }) => {
    // 1. Navigate to /nested_frames and resolve `page.frame({ name: 'frame-left' })`.
    await page.goto('/nested_frames');
    const frameLeft = page.frame({ name: 'frame-left' });

    // expect: The frame resolves and its URL is `https://the-internet.herokuapp.com/frame_left`.
    expect(frameLeft).not.toBeNull();
    expect(frameLeft!.url()).toBe(fullUrl('/frame_left'));

    // expect: The body text of `frame-left` is `LEFT`.
    await expect(frameLeft!.locator('body')).toHaveText('LEFT');

    // expect: No `#content` element exists in `frame-left`.
    await expect(frameLeft!.locator('#content')).toHaveCount(0);

    // 2. Resolve `page.frame({ name: 'frame-right' })`.
    const frameRight = page.frame({ name: 'frame-right' });

    // expect: The frame URL is `https://the-internet.herokuapp.com/frame_right`.
    expect(frameRight).not.toBeNull();
    expect(frameRight!.url()).toBe(fullUrl('/frame_right'));

    // expect: The body text of `frame-right` is `RIGHT`.
    await expect(frameRight!.locator('body')).toHaveText('RIGHT');

    // expect: No `#content` element exists in `frame-right`.
    await expect(frameRight!.locator('#content')).toHaveCount(0);
  });
});
