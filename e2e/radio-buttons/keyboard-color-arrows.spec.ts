// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Arrow keys cycle and wrap within the color group while updating the result', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons and focus the checked #blue radio.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      await page.locator('#blue').focus();

      // expect: document.activeElement is #blue and #result is Color: blue, Sport: none.
      expect(await page.evaluate(() => document.activeElement?.id)).toBe('blue');
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Press ArrowDown.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: #green is focused and checked; #result is Color: green, Sport: none.
      await expect(page.locator('#green')).toBeFocused();
      await expect(page.locator('#green')).toBeChecked();
      await expect(result).toHaveText('Color: green, Sport: none');
    });

    await test.step('Press ArrowDown again.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: #red is focused and checked; #result is Color: red, Sport: none.
      await expect(page.locator('#red')).toBeFocused();
      await expect(page.locator('#red')).toBeChecked();
      await expect(result).toHaveText('Color: red, Sport: none');
    });

    await test.step('Press ArrowDown again.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: Selection wraps to #blue; #blue is focused and checked; #result is Color: blue, Sport: none.
      await expect(page.locator('#blue')).toBeFocused();
      await expect(page.locator('#blue')).toBeChecked();
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Press ArrowUp.', async () => {
      await page.keyboard.press('ArrowUp');

      // expect: Selection wraps backward to #red; #red is focused and checked; #result is Color: red, Sport: none.
      await expect(page.locator('#red')).toBeFocused();
      await expect(page.locator('#red')).toBeChecked();
      await expect(result).toHaveText('Color: red, Sport: none');
    });

    await test.step('Press ArrowRight, then press Space.', async () => {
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
});
