// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Keyboard sport navigation skips disabled Hockey; Tab moves between groups at the checked color', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;
    let blue: import('@playwright/test').Locator;
    let football: import('@playwright/test').Locator;
    let tennis: import('@playwright/test').Locator;
    let hockey: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      blue = page.locator('#blue');
      football = page.locator('input[name="sport"][value="football"]');
      tennis = page.locator('input[name="sport"][value="tennis"]');
      hockey = page.locator('input[name="sport"][value="hockey"]');

      // expect: #blue is checked, no sport radio is checked, and #result is Color: blue, Sport: none.
      await expect(blue).toBeChecked();
      await expect(page.locator('input[name="sport"]:checked')).toHaveCount(0);
      await expect(result).toHaveText('Color: blue, Sport: none');

      await page.evaluate(() => {
        const hockeyInput = document.querySelector(
          'input[name="sport"][value="hockey"]',
        ) as HTMLInputElement;
        const state = window as unknown as { __hockeyEverChecked?: boolean };
        state.__hockeyEverChecked = hockeyInput.checked;
        hockeyInput.addEventListener('change', () => {
          if (hockeyInput.checked) state.__hockeyEverChecked = true;
        });
      });
    });

    await test.step('Focus #blue and press Tab; then press Shift+Tab.', async () => {
      await blue.focus();
      await page.keyboard.press('Tab');

      // expect: After Tab, focus moves from the color group to the Football sport input (input[name="sport"][value="football"]), because the color group is a single tab stop at the checked Blue radio.
      await expect(football).toBeFocused();

      await page.keyboard.press('Shift+Tab');

      // expect: After Shift+Tab from Football, focus returns to #blue.
      await expect(blue).toBeFocused();
    });

    await test.step('Focus the Football sport input (input[name="sport"][value="football"]) and press ArrowDown.', async () => {
      await football.focus();
      await page.keyboard.press('ArrowDown');

      // expect: Tennis becomes focused and checked; Football and Hockey are unchecked.
      await expect(tennis).toBeFocused();
      await expect(tennis).toBeChecked();
      await expect(football).not.toBeChecked();
      await expect(hockey).not.toBeChecked();

      // expect: #result becomes Color: blue, Sport: tennis.
      await expect(result).toHaveText('Color: blue, Sport: tennis');
    });

    await test.step('Press ArrowDown again.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: Focus and selection move to Football (skipping the disabled Hockey option and wrapping).
      await expect(football).toBeFocused();
      await expect(hockey).not.toBeFocused();

      // expect: Football is checked; Tennis and Hockey are unchecked.
      await expect(football).toBeChecked();
      await expect(tennis).not.toBeChecked();
      await expect(hockey).not.toBeChecked();

      // expect: #result becomes Color: blue, Sport: football.
      await expect(result).toHaveText('Color: blue, Sport: football');

      // expect: The disabled Hockey radio was never checked during the keyboard navigation.
      await expect(hockey).not.toBeChecked();
      expect(
        await page.evaluate(
          () => (window as unknown as { __hockeyEverChecked?: boolean }).__hockeyEverChecked,
        ),
      ).toBe(false);
    });
  });
});
