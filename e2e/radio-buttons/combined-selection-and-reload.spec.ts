// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Selections in both groups combine and reload restores defaults', async ({ page }) => {
    // 1. Navigate to /radio_buttons.
    await page.goto('/radio_buttons');
    const result = page.locator('#result');
    const form = page.locator('form#radio-buttons');
    const green = page.locator('#green');
    const red = page.locator('#red');
    const blue = page.locator('#blue');
    const football = page.locator('input[name="sport"][value="football"]');

    // expect: #result is Color: blue, Sport: none.
    await expect(result).toHaveText('Color: blue, Sport: none');

    // 2. Click #green, then click the Football input.
    await green.click();
    await football.click();

    // expect: #result becomes Color: green, Sport: football.
    await expect(result).toHaveText('Color: green, Sport: football');

    // expect: Exactly two radios are checked overall: Green and Football.
    await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);
    await expect(green).toBeChecked();
    await expect(football).toBeChecked();

    // 3. Click #red.
    await red.click();

    // expect: #result becomes Color: red, Sport: football (the sport selection is preserved).
    await expect(result).toHaveText('Color: red, Sport: football');

    // expect: Red and Football are checked; Green is unchecked; exactly two radios overall are checked.
    await expect(red).toBeChecked();
    await expect(football).toBeChecked();
    await expect(green).not.toBeChecked();
    await expect(form.locator('input[type="radio"]:checked')).toHaveCount(2);

    // 4. Reload the page.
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
