// spec: specs/nested-frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frameset structure and frame content', () => {
  test('Chained frameLocator reaches each nested frame', async ({ page }) => {
    await test.step('Navigate to /nested_frames.', async () => {
      await page.goto('/nested_frames');

      // expect: The page is loaded and frame locators are available.
      await expect(page).toHaveURL(/\/nested_frames$/);
      const frameTop = page.frameLocator('frame[name="frame-top"]');
      await expect(frameTop.locator('frame')).toHaveCount(3);
    });

    await test.step('Use a chained frameLocator from the top document to each nested frame.', async () => {
      // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content')` contains `MIDDLE`.
      await expect(
        page
          .frameLocator('frame[name="frame-top"]')
          .frameLocator('frame[name="frame-middle"]')
          .locator('#content'),
      ).toContainText('MIDDLE');

      // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body')` contains `LEFT`.
      await expect(
        page
          .frameLocator('frame[name="frame-top"]')
          .frameLocator('frame[name="frame-left"]')
          .locator('body'),
      ).toContainText('LEFT');

      // expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body')` contains `RIGHT`.
      await expect(
        page
          .frameLocator('frame[name="frame-top"]')
          .frameLocator('frame[name="frame-right"]')
          .locator('body'),
      ).toContainText('RIGHT');
    });

    await test.step('Use a single-level frameLocator for the bottom frame.', async () => {
      // expect: `page.frameLocator('frame[name="frame-bottom"]').locator('body')` contains `BOTTOM`.
      await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toContainText(
        'BOTTOM',
      );
    });
  });
});
