// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Selecting a color through its associated label', async ({ page }) => {
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');

      // expect: #result is Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step("Click the Green color label (e.g. page.getByLabel('Green') or label[for=green]).", async () => {
      await page.locator('label[for="green"]').click();

      // expect: #green becomes checked and #blue is unchecked.
      await expect(page.locator('#green')).toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();

      // expect: #result becomes Color: green, Sport: none.
      await expect(result).toHaveText('Color: green, Sport: none');
    });

    await test.step('Click label[for=red].', async () => {
      await page.locator('label[for="red"]').click();

      // expect: #red becomes checked; #green and #blue are not checked.
      await expect(page.locator('#red')).toBeChecked();
      await expect(page.locator('#green')).not.toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();

      // expect: #result becomes Color: red, Sport: none.
      await expect(result).toHaveText('Color: red, Sport: none');
    });
  });
});
