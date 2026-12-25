// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Keyboard sport navigation skips disabled Hockey; Tab moves between groups at the checked color', async ({
    page,
  }) => {
    // 1. Navigate to /radio_buttons.
    await page.goto('/radio_buttons');
    const result = page.locator('#result');
    const blue = page.locator('#blue');
    const football = page.locator('input[name="sport"][value="football"]');
    const tennis = page.locator('input[name="sport"][value="tennis"]');
    const hockey = page.locator('input[name="sport"][value="hockey"]');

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

    // 2. Focus #blue and press Tab; then press Shift+Tab.
    await blue.focus();
    await page.keyboard.press('Tab');

    // expect: After Tab, focus moves from the color group to the Football sport input (input[name="sport"][value="football"]), because the color group is a single tab stop at the checked Blue radio.
    await expect(football).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    // expect: After Shift+Tab from Football, focus returns to #blue.
    await expect(blue).toBeFocused();

    // 3. Focus the Football sport input (input[name="sport"][value="football"]) and press ArrowDown.
    await football.focus();
    await page.keyboard.press('ArrowDown');

    // expect: Tennis becomes focused and checked; Football and Hockey are unchecked.
    await expect(tennis).toBeFocused();
    await expect(tennis).toBeChecked();
    await expect(football).not.toBeChecked();
    await expect(hockey).not.toBeChecked();

    // expect: #result becomes Color: blue, Sport: tennis.
    await expect(result).toHaveText('Color: blue, Sport: tennis');

    // 4. Press ArrowDown again.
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
