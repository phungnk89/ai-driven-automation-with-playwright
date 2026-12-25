// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Letters, digits and symbols', () => {
  test('Pressing letter keys reports uppercase key names', async ({ page }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    await test.step('Navigate to /key_presses and focus `#target`.', async () => {
      await page.goto('/key_presses');
      await target.focus();
    });

    await test.step('Press the `a` key once.', async () => {
      await page.keyboard.press('a');

      // expect: `#result` shows 'You entered: A'.
      await expect(result).toHaveText('You entered: A');

      // expect: `#target` value is 'a'.
      await expect(target).toHaveValue('a');
    });

    await test.step('Press `Shift+A`.', async () => {
      await page.keyboard.press('Shift+A');

      // expect: `#result` shows 'You entered: A'.
      await expect(result).toHaveText('You entered: A');

      // expect: `#target` value is 'aA'.
      await expect(target).toHaveValue('aA');
    });

    await test.step('Press `b` and then `z`.', async () => {
      await page.keyboard.press('b');

      // expect: After `b`, `#result` shows 'You entered: B' and `#target` value is 'aAb'.
      await expect(result).toHaveText('You entered: B');
      await expect(target).toHaveValue('aAb');

      await page.keyboard.press('z');

      // expect: After `z`, `#result` shows 'You entered: Z' (last key replaces the previous result) and `#target` value is 'aAbz'.
      await expect(result).toHaveText('You entered: Z');
      await expect(target).toHaveValue('aAbz');
    });
  });
});
