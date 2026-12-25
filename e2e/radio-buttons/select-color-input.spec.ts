// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Selecting a color by clicking its input updates the result and exclusivity', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;
    let form: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      form = page.locator('form#radio-buttons');

      // expect: #result is Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Click #green.', async () => {
      await page.locator('#green').click();

      // expect: #result becomes Color: green, Sport: none.
      await expect(result).toHaveText('Color: green, Sport: none');

      // expect: #green is checked; #blue and #red are not checked.
      await expect(page.locator('#green')).toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();
      await expect(page.locator('#red')).not.toBeChecked();

      // expect: Only one radio in the color group is checked, and only one radio overall is checked.
      await expect(form.locator('input[name="color"]:checked')).toHaveCount(1);
      await expect(form.locator('input[type="radio"]:checked')).toHaveCount(1);

      // expect: #green has a checked attribute and #blue does not.
      expect(await page.locator('#green').evaluate((el) => el.hasAttribute('checked'))).toBe(true);
      expect(await page.locator('#blue').evaluate((el) => el.hasAttribute('checked'))).toBe(false);
    });

    await test.step('Click #red.', async () => {
      await page.locator('#red').click();

      // expect: #result becomes Color: red, Sport: none.
      await expect(result).toHaveText('Color: red, Sport: none');

      // expect: #red is checked; #green and #blue are not checked.
      await expect(page.locator('#red')).toBeChecked();
      await expect(page.locator('#green')).not.toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();

      // expect: Exactly one radio overall is checked.
      await expect(form.locator('input[type="radio"]:checked')).toHaveCount(1);
    });
  });
});
