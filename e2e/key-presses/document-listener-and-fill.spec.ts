// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Focus, typing and edge behavior', () => {
  test('Document-level listener fires without focus, and programmatic fill does not', async ({
    page,
  }) => {
    const target = page.locator('#target');
    const result = page.locator('#result');

    await test.step('Navigate to /key_presses.', async () => {
      await page.goto('/key_presses');
    });

    await test.step('Click the page heading (`h3`) so focus leaves any form control, then press `a`.', async () => {
      await page.getByRole('heading', { name: 'Key Presses', level: 3 }).click();
      await page.keyboard.press('a');

      // expect: `#result` shows 'You entered: A'.
      await expect(result).toHaveText('You entered: A');

      // expect: `#target` value remains empty (the key was not typed into the input).
      await expect(target).toHaveValue('');
    });

    await test.step('Press `ArrowDown` with the heading still focused, then press `a` and `b`.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: After ArrowDown, `#result` shows 'You entered: DOWN'.
      await expect(result).toHaveText('You entered: DOWN');

      await page.keyboard.press('a');
      await page.keyboard.press('b');

      // expect: After `a` then `b`, `#result` shows 'You entered: B' (only the last key is displayed).
      await expect(result).toHaveText('You entered: B');

      // expect: `#target` value is still empty.
      await expect(target).toHaveValue('');
    });

    await test.step("Set `#target` value to 'abc' with `fill('abc')`.", async () => {
      await target.fill('abc');

      // expect: `#target` value is 'abc'.
      await expect(target).toHaveValue('abc');

      // expect: `#result` remains 'You entered: B' because `fill()` does not dispatch keydown events.
      await expect(result).toHaveText('You entered: B');
    });

    await test.step('Focus `#target` and press `x`.', async () => {
      await target.focus();
      await page.keyboard.press('x');

      // expect: `#target` value is 'abcx'.
      await expect(target).toHaveValue('abcx');

      // expect: `#result` shows 'You entered: X'.
      await expect(result).toHaveText('You entered: X');
    });
  });
});
