// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Clicking an already-selected color leaves it selected', async ({ page }) => {
    let result: import('@playwright/test').Locator;
    let form: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      form = page.locator('form#radio-buttons');

      // expect: #blue is checked and #result is Color: blue, Sport: none.
      await expect(page.locator('#blue')).toBeChecked();
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Click the already-checked #blue input.', async () => {
      await page.locator('#blue').click();

      // expect: #blue remains checked (a radio cannot be toggled off by clicking it again).
      await expect(page.locator('#blue')).toBeChecked();

      // expect: #result remains Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');

      // expect: Exactly one color radio is checked.
      await expect(form.locator('input[name="color"]:checked')).toHaveCount(1);
    });

    await test.step('Click #green twice.', async () => {
      await page.locator('#green').click();
      await page.locator('#green').click();

      // expect: #green remains checked, #blue is unchecked.
      await expect(page.locator('#green')).toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();

      // expect: #result remains Color: green, Sport: none.
      await expect(result).toHaveText('Color: green, Sport: none');
    });
  });
});
