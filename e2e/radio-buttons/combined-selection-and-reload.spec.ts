// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Selections in both groups combine and reload restores defaults', async ({ page }) => {
    let result: import('@playwright/test').Locator;
    let form: import('@playwright/test').Locator;
    let green: import('@playwright/test').Locator;
    let red: import('@playwright/test').Locator;
    let blue: import('@playwright/test').Locator;
    let football: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      form = page.locator('form#radio-buttons');
      green = page.locator('#green');
      red = page.locator('#red');
      blue = page.locator('#blue');
      football = page.locator('input[name="sport"][value="football"]');

      // expect: #result is Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Click #green, then click the Football input.', async () => {
      await green.click();
      await football.click();

      // expect: #result becomes Color: green, Sport: football.
      await expect(result).toHaveText('Color: green, Sport: football');

      // expect: Exactly two radios are checked overall: Green and Football.
      await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);
      await expect(green).toBeChecked();
      await expect(football).toBeChecked();
    });

    await test.step('Click #red.', async () => {
      await red.click();

      // expect: #result becomes Color: red, Sport: football (the sport selection is preserved).
      await expect(result).toHaveText('Color: red, Sport: football');

      // expect: Red and Football are checked; Green is unchecked; exactly two radios overall are checked.
      await expect(red).toBeChecked();
      await expect(football).toBeChecked();
      await expect(green).not.toBeChecked();
      await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #blue is checked again and Red/Green are unchecked.
      await expect(blue).toBeChecked();
      await expect(red).not.toBeChecked();
      await expect(green).not.toBeChecked();

      // expect: No sport radio is checked.
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);

      // expect: #result resets to Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });
  });
});
