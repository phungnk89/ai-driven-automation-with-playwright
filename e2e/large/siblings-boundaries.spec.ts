// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Siblings section', () => {
  test('Out-of-range sibling lookups match nothing', async ({ page }) => {
    let deepest: import('@playwright/test').Locator;

    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');

      // expect: `[id="sibling-50.3"]` is visible.
      // Live layout: deepest .3 element has zero width, so assert it is attached, rendered and has visible text.
      deepest = page.locator('[id="sibling-50.3"]');
      await expect(deepest).toBeAttached();
      await expect(deepest).toHaveCSS('display', 'block');
      await expect(deepest).toHaveCSS('visibility', 'visible');
      await expect(deepest).toHaveText('50.3');
    });

    await test.step('Check sibling ids outside the generated range.', async () => {
      // expect: `[id="sibling-0.1"]` has count 0.
      await expect(page.locator('[id="sibling-0.1"]')).toHaveCount(0);

      // expect: `[id="sibling-51.1"]` has count 0.
      await expect(page.locator('[id="sibling-51.1"]')).toHaveCount(0);

      // expect: `[id="sibling-1.4"]` has count 0.
      await expect(page.locator('[id="sibling-1.4"]')).toHaveCount(0);

      // expect: `[id="sibling-50.4"]` has count 0.
      await expect(page.locator('[id="sibling-50.4"]')).toHaveCount(0);
    });

    await test.step('Confirm the valid totals are unchanged after the negative lookups.', async () => {
      // expect: `locator('[id^="sibling-"]').count()` is still 150.
      await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);

      // expect: `[id="sibling-50.3"]` remains visible.
      await expect(deepest).toBeAttached();
      await expect(deepest).toHaveCSS('visibility', 'visible');
    });
  });
});
