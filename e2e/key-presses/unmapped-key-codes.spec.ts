// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Focus, typing and edge behavior', () => {
  test('Keys outside the keyboard map yield blank or undefined names', async ({ page }) => {
    const result = page.locator('#result');

    let dispatchSyntheticKeydown: (which: number) => Promise<void>;

    await test.step('Navigate to /key_presses.', async () => {
      await page.goto('/key_presses');

      dispatchSyntheticKeydown = async (which: number) => {
        await page.evaluate((keyWhich) => {
          const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
          Object.defineProperty(event, 'which', { get: () => keyWhich });
          Object.defineProperty(event, 'keyCode', { get: () => keyWhich });
          document.dispatchEvent(event);
        }, which);
      };
    });

    await test.step('Dispatch a synthetic bubbling `keydown` event on `document` whose `which` property is 0.', async () => {
      await dispatchSyntheticKeydown(0);

      // expect: `#result` text is exactly 'You entered: ' (trailing space).
      await expect(result).toHaveText('You entered: ');
      await expect(result).toHaveText('You entered: ');
    });

    await test.step('Dispatch the same event with `which` set to 255.', async () => {
      await dispatchSyntheticKeydown(255);

      // expect: `#result` text is exactly 'You entered: ' (the array contains an empty string at that index).
      await expect(result).toHaveText('You entered: ');
      await expect(result).toHaveText('You entered: ');
    });

    await test.step('Dispatch the same event with `which` set to 256, then with `which` set to 999.', async () => {
      await dispatchSyntheticKeydown(256);

      // expect: After 256, `#result` shows 'You entered: undefined'.
      await expect(result).toHaveText('You entered: undefined');

      await dispatchSyntheticKeydown(999);

      // expect: After 999, `#result` shows 'You entered: undefined'.
      await expect(result).toHaveText('You entered: undefined');
    });
  });
});
