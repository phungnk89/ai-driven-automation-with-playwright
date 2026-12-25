// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Letters, digits and symbols', () => {
  test('Digit, symbol and empty-mapping keys', async ({ page }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    await test.step('Navigate to /key_presses and focus `#target`.', async () => {
      await page.goto('/key_presses');
      await target.focus();
    });

    await test.step('Press `0`, then `9`.', async () => {
      await page.keyboard.press('0');

      // expect: After `0`, `#result` shows 'You entered: 0' and `#target` value is '0'.
      await expect(result).toHaveText('You entered: 0');
      await expect(target).toHaveValue('0');

      await page.keyboard.press('9');

      // expect: After `9`, `#result` shows 'You entered: 9' and `#target` value is '09'.
      await expect(result).toHaveText('You entered: 9');
      await expect(target).toHaveValue('09');
    });

    await test.step('Press `Shift+1` and then `$`.', async () => {
      await page.keyboard.press('Shift+1');

      // expect: After `Shift+1`, `#result` shows 'You entered: 1' and `#target` value is '091' (observed behavior in this environment).
      await expect(result).toHaveText('You entered: 1');
      await expect(target).toHaveValue('091');

      await page.keyboard.press('$');

      // expect: After `$`, `#result` shows 'You entered: 4' and `#target` value is '091$'.
      await expect(result).toHaveText('You entered: 4');
      await expect(target).toHaveValue('091$');
    });

    await test.step('Press Space, Comma, Period, Slash, Quote, Backquote, BracketLeft, Backslash and NumpadAdd one at a time.', async () => {
      await page.keyboard.press('Space');

      // expect: Space shows 'You entered: SPACE' and inserts a space in `#target`.
      await expect(result).toHaveText('You entered: SPACE');
      await expect(target).toHaveValue('091$ ');

      await page.keyboard.press('Comma');
      // expect: `#result` shows 'You entered: COMMA' for Comma.
      await expect(result).toHaveText('You entered: COMMA');

      await page.keyboard.press('Period');
      // expect: `#result` shows 'You entered: PERIOD' for Period.
      await expect(result).toHaveText('You entered: PERIOD');

      await page.keyboard.press('Slash');
      // expect: `#result` shows 'You entered: SLASH' for Slash.
      await expect(result).toHaveText('You entered: SLASH');

      await page.keyboard.press('Quote');
      // expect: `#result` shows 'You entered: QUOTE' for Quote.
      await expect(result).toHaveText('You entered: QUOTE');

      await page.keyboard.press('Backquote');
      // expect: `#result` shows 'You entered: BACK_QUOTE' for Backquote.
      await expect(result).toHaveText('You entered: BACK_QUOTE');

      await page.keyboard.press('BracketLeft');
      // expect: `#result` shows 'You entered: OPEN_BRACKET' for BracketLeft.
      await expect(result).toHaveText('You entered: OPEN_BRACKET');

      await page.keyboard.press('Backslash');
      // expect: `#result` shows 'You entered: BACK_SLASH' for Backslash.
      await expect(result).toHaveText('You entered: BACK_SLASH');

      await page.keyboard.press('NumpadAdd');
      // expect: `#result` shows 'You entered: ADD' for NumpadAdd.
      await expect(result).toHaveText('You entered: ADD');
    });

    await test.step("Clear `#target` with `fill('')`, then press `Semicolon`, `Minus` and `Equal` one at a time.", async () => {
      await target.fill('');
      await page.keyboard.press('Semicolon');

      // expect: After Semicolon, `#result` text is exactly 'You entered: ' (trailing space, empty mapped name) and `#target` value is ';'.
      await expect(result).toHaveText('You entered: ');
      await expect(result).toHaveText('You entered: ');
      await expect(target).toHaveValue(';');

      await page.keyboard.press('Minus');

      // expect: After Minus, `#result` text is exactly 'You entered: ' and `#target` value is ';-'.
      await expect(result).toHaveText('You entered: ');
      await expect(result).toHaveText('You entered: ');
      await expect(target).toHaveValue(';-');

      await page.keyboard.press('Equal');

      // expect: After Equal, `#result` text is exactly 'You entered: ' and `#target` value is ';-='.
      await expect(result).toHaveText('You entered: ');
      await expect(result).toHaveText('You entered: ');
      await expect(target).toHaveValue(';-=');
    });
  });
});
