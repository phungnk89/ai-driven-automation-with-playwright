// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and form controls', () => {
  test('Range slider preview mirrors the input value and clamps to max', async ({ page }) => {
    let experience: import('@playwright/test').Locator;
    let preview: import('@playwright/test').Locator;

    await test.step('Navigate to /large_form.', async () => {
      await page.goto('/large_form');
      experience = page.locator('#experience');
      preview = page.locator('#experience-value');

      // expect: `#experience` value is '5' and `#experience-value` text is '5'.
      await expect(experience).toHaveValue('5');
      await expect(preview).toHaveText('5');
    });

    await test.step("Set `#experience` to '0' using `fill('0')`.", async () => {
      await experience.fill('0');

      // expect: `#experience` value is '0'.
      await expect(experience).toHaveValue('0');

      // expect: `#experience-value` text becomes '0'.
      await expect(preview).toHaveText('0');
    });

    await test.step("Set `#experience` to '12' and then to '30'.", async () => {
      await experience.fill('12');

      // expect: After '12', `#experience` value is '12' and `#experience-value` shows '12'.
      await expect(experience).toHaveValue('12');
      await expect(preview).toHaveText('12');

      await experience.fill('30');

      // expect: After '30', `#experience` value is '30' and `#experience-value` shows '30'.
      await expect(experience).toHaveValue('30');
      await expect(preview).toHaveText('30');
    });

    await test.step("Attempt to set `#experience` to '31' (one above max).", async () => {
      await experience.fill('31');

      // expect: `#experience` value is clamped to '30'.
      await expect(experience).toHaveValue('30');

      // expect: `#experience-value` shows '30'.
      await expect(preview).toHaveText('30');
    });
  });
});
