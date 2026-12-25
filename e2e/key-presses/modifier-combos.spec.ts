// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Special keys, modifiers and arrows', () => {
  test('Modifiers alone and modifier combinations', async ({ page }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    await test.step('Navigate to /key_presses and focus `#target`.', async () => {
      await page.goto('/key_presses');
      await target.focus();
    });

    await test.step('Press `Control`, `Shift`, `Alt` and `Meta` one at a time.', async () => {
      await page.keyboard.press('Control');
      // expect: `#result` shows 'You entered: CONTROL' after Control.
      await expect(result).toHaveText('You entered: CONTROL');

      await page.keyboard.press('Shift');
      // expect: `#result` shows 'You entered: SHIFT' after Shift.
      await expect(result).toHaveText('You entered: SHIFT');

      await page.keyboard.press('Alt');
      // expect: `#result` shows 'You entered: ALT' after Alt.
      await expect(result).toHaveText('You entered: ALT');

      await page.keyboard.press('Meta');
      // expect: `#result` shows 'You entered: WIN' after Meta.
      await expect(result).toHaveText('You entered: WIN');
    });

    await test.step("Clear `#target` with `fill('')` and press `Control+a`.", async () => {
      await target.fill('');
      await page.keyboard.press('Control+a');

      // expect: `#result` shows 'You entered: A' (only the letter is reported, not the combo).
      await expect(result).toHaveText('You entered: A');

      // expect: `#target` value stays empty.
      await expect(target).toHaveValue('');
    });

    await test.step('Clear `#target` before each press, then press `Control+c`, `Control+v`, `Control+z` and `Control+Shift+A` one at a time.', async () => {
      await target.fill('');
      await page.keyboard.press('Control+c');
      // expect: `#result` shows 'You entered: C' after Control+c.
      await expect(result).toHaveText('You entered: C');
      await expect(target).toHaveValue('');

      await target.fill('');
      await page.keyboard.press('Control+v');
      // expect: `#result` shows 'You entered: V' after Control+v.
      await expect(result).toHaveText('You entered: V');
      await expect(target).toHaveValue('');

      await target.fill('');
      await page.keyboard.press('Control+z');
      // expect: `#result` shows 'You entered: Z' after Control+z.
      await expect(result).toHaveText('You entered: Z');
      await expect(target).toHaveValue('');

      await target.fill('');
      await page.keyboard.press('Control+Shift+A');
      // expect: `#result` shows 'You entered: A' after Control+Shift+A.
      await expect(result).toHaveText('You entered: A');
      // expect: `#target` value stays empty after each combo.
      await expect(target).toHaveValue('');
    });

    await test.step('Clear `#target` before each press, then press `Meta+a`, `Alt+a` and `Shift+Tab`.', async () => {
      await target.fill('');
      await page.keyboard.press('Meta+a');
      // expect: `#result` shows 'You entered: A' after Meta+a.
      await expect(result).toHaveText('You entered: A');
      await expect(target).toHaveValue('');

      await target.fill('');
      await page.keyboard.press('Alt+a');
      // expect: `#result` shows 'You entered: A' after Alt+a.
      await expect(result).toHaveText('You entered: A');
      await expect(target).toHaveValue('');

      await target.fill('');
      await page.keyboard.press('Shift+Tab');
      // expect: `#result` shows 'You entered: TAB' after Shift+Tab.
      await expect(result).toHaveText('You entered: TAB');
      // expect: `#target` value stays empty after each combo.
      await expect(target).toHaveValue('');
    });
  });
});
