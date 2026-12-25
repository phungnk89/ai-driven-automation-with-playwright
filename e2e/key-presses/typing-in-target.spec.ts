// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Focus, typing and edge behavior', () => {
  test('Typing into the target input updates the result on each keystroke', async ({ page }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    await test.step('Navigate to /key_presses and click `#target`.', async () => {
      await page.goto('/key_presses');
      await target.click();
    });

    await test.step('Type `hello` with the keyboard.', async () => {
      await page.keyboard.type('hello');

      // expect: `#target` value is 'hello'.
      await expect(target).toHaveValue('hello');

      // expect: `#result` shows 'You entered: O' (the final typed character).
      await expect(result).toHaveText('You entered: O');
    });

    await test.step('Press `Backspace` while `#target` is focused.', async () => {
      await page.keyboard.press('Backspace');

      // expect: `#target` value is 'hell'.
      await expect(target).toHaveValue('hell');

      // expect: `#result` shows 'You entered: BACK_SPACE'.
      await expect(result).toHaveText('You entered: BACK_SPACE');
    });

    await test.step("Press `h` via `keyboard.down('h')` and inspect `#result` before sending keyup.", async () => {
      await page.keyboard.down('h');

      // expect: While the key is still down, `#result` already shows 'You entered: H' (updates on keydown).
      await expect(result).toHaveText('You entered: H');

      await page.keyboard.up('h');

      // expect: After `keyboard.up('h')`, `#target` value is 'hellh' and `#result` remains 'You entered: H'.
      await expect(target).toHaveValue('hellh');
      await expect(result).toHaveText('You entered: H');
    });
  });
});
