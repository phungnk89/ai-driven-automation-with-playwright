// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Frames hub and navigation', () => {
  test('Hub links navigate to Nested Frames and iFrame and Back returns', async ({ page }) => {
    await test.step("Navigate to /frames and click the 'Nested Frames' link.", async () => {
      await page.goto('/frames');
      await page.getByRole('link', { name: 'Nested Frames' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/nested_frames.
      await expect(page).toHaveURL('/nested_frames');

      // expect: page.frames() reports six frames: main ('', /nested_frames), frame-top (/frame_top), frame-bottom (/frame_bottom), frame-left (/frame_left), frame-middle (/frame_middle) and frame-right (/frame_right).
      await expect
        .poll(() => page.frames().map((frame) => frame.name()), { timeout: 5000 })
        .toEqual(['', 'frame-top', 'frame-bottom', 'frame-left', 'frame-middle', 'frame-right']);
      expect(page.frames().map((frame) => frame.url())).toEqual([
        fullUrl('/nested_frames'),
        fullUrl('/frame_top'),
        fullUrl('/frame_bottom'),
        fullUrl('/frame_left'),
        fullUrl('/frame_middle'),
        fullUrl('/frame_right'),
      ]);
    });

    await test.step('Go back with page.goBack().', async () => {
      await page.goBack();

      // expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible.
      await expect(page).toHaveURL('/frames');
      await expect(page.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();
    });

    await test.step("Click the 'iFrame' link.", async () => {
      await page.getByRole('link', { name: 'iFrame', exact: true }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/iframe.
      await expect(page).toHaveURL('/iframe');

      // expect: Heading level 3 'An iFrame containing the TinyMCE WYSIWYG Editor' is visible.
      await expect(
        page.getByRole('heading', {
          name: 'An iFrame containing the TinyMCE WYSIWYG Editor',
          level: 3,
        }),
      ).toBeVisible();

      // expect: page.frames() reports two frames: the main /iframe document and the editor frame named 'mce_0_ifr'.
      await expect
        .poll(() => page.frames().map((frame) => frame.name()), { timeout: 10000 })
        .toEqual(['', 'mce_0_ifr']);
      expect(page.frames().map((frame) => frame.url())).toEqual([
        fullUrl('/iframe'),
        'about:srcdoc',
      ]);
    });

    await test.step('Go back with page.goBack().', async () => {
      await page.goBack();

      // expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible again.
      await expect(page).toHaveURL('/frames');
      await expect(page.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();
    });
  });
});
