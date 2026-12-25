// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combined state, keyboard navigation and reset', () => {
  test('Space selects a focused unchecked radio; Enter does not submit', async ({ page }) => {
    // 1. Navigate to /radio_buttons and programmatically focus the unchecked #red radio.
    await page.goto('/radio_buttons');
    const result = page.locator('#result');
    await page.locator('#red').focus();

    // expect: #red is focused, #red is not checked, and #blue is checked.
    await expect(page.locator('#red')).toBeFocused();
    await expect(page.locator('#red')).not.toBeChecked();
    await expect(page.locator('#blue')).toBeChecked();

    // 2. Press Space.
    await page.keyboard.press('Space');

    // expect: #red becomes checked and #blue becomes unchecked.
    await expect(page.locator('#red')).toBeChecked();
    await expect(page.locator('#blue')).not.toBeChecked();

    // expect: #result becomes Color: red, Sport: none.
    await expect(result).toHaveText('Color: red, Sport: none');

    // 3. Reload the page (page.reload()) and focus the unchecked #red radio again.
    await page.reload();
    await expect(page.locator('#blue')).toBeChecked();
    await expect(result).toHaveText('Color: blue, Sport: none');
    await page.locator('#red').focus();

    // 4. Press Enter.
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
