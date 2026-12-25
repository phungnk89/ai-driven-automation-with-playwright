// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Arrow keys cycle and wrap within the color group while updating the result', async ({
    page,
  }) => {
    // 1. Navigate to /radio_buttons and focus the checked #blue radio.
    await page.goto('/radio_buttons');
    const result = page.locator('#result');
    await page.locator('#blue').focus();

    // expect: document.activeElement is #blue and #result is Color: blue, Sport: none.
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('blue');
    await expect(result).toHaveText('Color: blue, Sport: none');

    // 2. Press ArrowDown.
    await page.keyboard.press('ArrowDown');

    // expect: #green is focused and checked; #result is Color: green, Sport: none.
    await expect(page.locator('#green')).toBeFocused();
    await expect(page.locator('#green')).toBeChecked();
    await expect(result).toHaveText('Color: green, Sport: none');

    // 3. Press ArrowDown again.
    await page.keyboard.press('ArrowDown');

    // expect: #red is focused and checked; #result is Color: red, Sport: none.
    await expect(page.locator('#red')).toBeFocused();
    await expect(page.locator('#red')).toBeChecked();
    await expect(result).toHaveText('Color: red, Sport: none');

    // 4. Press ArrowDown again.
    await page.keyboard.press('ArrowDown');

    // expect: Selection wraps to #blue; #blue is focused and checked; #result is Color: blue, Sport: none.
    await expect(page.locator('#blue')).toBeFocused();
    await expect(page.locator('#blue')).toBeChecked();
    await expect(result).toHaveText('Color: blue, Sport: none');

    // 5. Press ArrowUp.
    await page.keyboard.press('ArrowUp');

    // expect: Selection wraps backward to #red; #red is focused and checked; #result is Color: red, Sport: none.
    await expect(page.locator('#red')).toBeFocused();
    await expect(page.locator('#red')).toBeChecked();
    await expect(result).toHaveText('Color: red, Sport: none');

    // 6. Press ArrowRight, then press Space.
    await page.keyboard.press('ArrowRight');

    // expect: After ArrowRight, #blue is focused and checked with #result Color: blue, Sport: none.
    await expect(page.locator('#blue')).toBeFocused();
    await expect(page.locator('#blue')).toBeChecked();
    await expect(result).toHaveText('Color: blue, Sport: none');

    await page.keyboard.press('Space');

    // expect: After Space on the already-checked Blue, #blue stays checked and #result remains Color: blue, Sport: none.
    await expect(page.locator('#blue')).toBeChecked();
    await expect(result).toHaveText('Color: blue, Sport: none');
  });
});
