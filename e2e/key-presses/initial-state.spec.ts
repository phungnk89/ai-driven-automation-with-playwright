// spec: specs/key-presses.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state', () => {
  test('Fresh page shows empty input and empty result', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/key_presses.', async () => {
      await page.goto('/key_presses');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Key Presses' is visible.
      await expect(page.getByRole('heading', { name: 'Key Presses', level: 3 })).toBeVisible();

      // expect: The explanatory paragraph about pressing a key is visible.
      await expect(
        page.locator('p', { hasText: 'Press a key and see what you inputted' }),
      ).toBeVisible();

      // expect: Text input `#target` is visible, enabled and has an empty value.
      const target = page.locator('#target');
      await expect(target).toBeVisible();
      await expect(target).toBeEnabled();
      await expect(target).toHaveValue('');

      // expect: `#target` has type 'text'.
      await expect(target).toHaveAttribute('type', 'text');
    });

    await test.step('Read `#result` before any key is pressed.', async () => {
      const result = page.locator('#result');

      // expect: `#result` exists and its text is exactly empty ('').
      await expect(result).toHaveCount(1);
      await expect(result).toHaveText('');
      await expect(result).toHaveText('');

      // expect: The computed color of `#result` is 'rgb(0, 128, 0)'.
      await expect(result).toHaveCSS('color', 'rgb(0, 128, 0)');

      // expect: No text 'You entered:' is visible on the page.
      await expect(page.getByText('You entered:')).toHaveCount(0);
    });

    await test.step('Inspect focus after load.', async () => {
      // expect: The active element is the document body (no input focused by default).
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
    });
  });
});
