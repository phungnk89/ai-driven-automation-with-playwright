// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Reload', () => {
  test('Reload clears result and input value', async ({ page }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    // 1. Navigate to /key_presses and press `a`, then `Space`.
    await page.goto('/key_presses');
    await target.focus();
    await page.keyboard.press('a');
    await page.keyboard.press('Space');

    // expect: `#result` shows 'You entered: SPACE'.
    await expect(result).toHaveText('You entered: SPACE');

    // expect: `#target` value is 'a '.
    await expect(target).toHaveValue('a ');

    // 2. Reload the page.
    await page.reload();

    // expect: `#result` text is empty.
    await expect(result).toHaveText('');
    await expect(result).toHaveText('');

    // expect: `#target` value is empty.
    await expect(target).toHaveValue('');

    // 3. Press `F1` after reload.
    await page.keyboard.press('F1');

    // expect: `#result` shows 'You entered: F1'.
    await expect(result).toHaveText('You entered: F1');

    // expect: `#target` value remains empty.
    await expect(target).toHaveValue('');
  });
});
