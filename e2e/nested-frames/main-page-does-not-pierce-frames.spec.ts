// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frameset structure and frame content', () => {
  test('Locators on the main page do not cross frame boundaries', async ({ page }) => {
    await test.step('Navigate to /nested_frames.', async () => {
      await page.goto('/nested_frames');

      // expect: The page URL is https://the-internet.herokuapp.com/nested_frames.
      await expect(page).toHaveURL('/nested_frames');
    });

    await test.step('Query for body content and frame text using ordinary page locators.', async () => {
      // expect: `page.locator('body').count()` is 0 (the main document is a frameset).
      await expect(page.locator('body')).toHaveCount(0);

      // expect: `page.getByText('MIDDLE').count()` is 0.
      await expect(page.getByText('MIDDLE')).toHaveCount(0);

      // expect: `page.getByText('LEFT').count()` is 0.
      await expect(page.getByText('LEFT')).toHaveCount(0);

      // expect: `page.getByText('RIGHT').count()` is 0.
      await expect(page.getByText('RIGHT')).toHaveCount(0);

      // expect: `page.getByText('BOTTOM').count()` is 0.
      await expect(page.getByText('BOTTOM')).toHaveCount(0);
    });

    await test.step('Confirm the same texts are found when searching the child frames.', async () => {
      // expect: `MIDDLE` is found in `frame-middle`, `LEFT` in `frame-left`, `RIGHT` in `frame-right`, and `BOTTOM` in `frame-bottom`.
      const frameMiddle = page.frame({ name: 'frame-middle' });
      const frameLeft = page.frame({ name: 'frame-left' });
      const frameRight = page.frame({ name: 'frame-right' });
      const frameBottom = page.frame({ name: 'frame-bottom' });
      expect(frameMiddle).not.toBeNull();
      expect(frameLeft).not.toBeNull();
      expect(frameRight).not.toBeNull();
      expect(frameBottom).not.toBeNull();
      await expect(frameMiddle!.getByText('MIDDLE')).toHaveCount(1);
      await expect(frameLeft!.getByText('LEFT')).toHaveCount(1);
      await expect(frameRight!.getByText('RIGHT')).toHaveCount(1);
      await expect(frameBottom!.getByText('BOTTOM')).toHaveCount(1);
    });
  });
});
