// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Space selects a focused unchecked radio; Enter does not submit', async ({ page }) => {
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons and programmatically focus the unchecked #red radio.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      await page.locator('#red').focus();

      // expect: #red is focused, #red is not checked, and #blue is checked.
      await expect(page.locator('#red')).toBeFocused();
      await expect(page.locator('#red')).not.toBeChecked();
      await expect(page.locator('#blue')).toBeChecked();
    });

    await test.step('Press Space.', async () => {
      await page.keyboard.press('Space');

      // expect: #red becomes checked and #blue becomes unchecked.
      await expect(page.locator('#red')).toBeChecked();
      await expect(page.locator('#blue')).not.toBeChecked();

      // expect: #result becomes Color: red, Sport: none.
      await expect(result).toHaveText('Color: red, Sport: none');
    });

    await test.step('Reload the page (page.reload()) and focus the unchecked #red radio again.', async () => {
      await page.reload();
      await expect(page.locator('#blue')).toBeChecked();
      await expect(result).toHaveText('Color: blue, Sport: none');
      await page.locator('#red').focus();
    });

    await test.step('Press Enter.', async () => {
      await page.keyboard.press('Enter');

      // expect: The page URL remains https://the-internet.herokuapp.com/radio_buttons (no navigation or submission).
      await expect(page).toHaveURL('/radio_buttons');

      // expect: #red remains unchecked and #blue remains checked.
      await expect(page.locator('#red')).not.toBeChecked();
      await expect(page.locator('#blue')).toBeChecked();

      // expect: #result remains Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });
  });
});
