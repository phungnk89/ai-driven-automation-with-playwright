// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Editable text field accepts typing and fill', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/readonly.
    await page.goto('/readonly');
    const textfield = page.locator('#textfield');

    // expect: #textfield has value 'I am editable' and is editable.
    await expect(textfield).toHaveValue('I am editable');
    await expect(textfield).toBeEditable();

    // 2. Click #textfield and type 'XYZ' with the keyboard.
    await textfield.click();
    await page.keyboard.type('XYZ');

    // expect: #textfield is focused.
    await expect(textfield).toBeFocused();

    // expect: #textfield value becomes 'I am editableXYZ' (typing inserts at the caret).
    await expect(textfield).toHaveValue('I am editableXYZ');

    // 3. Fill #textfield with 'Hello read-only page'.
    await textfield.fill('Hello read-only page');

    // expect: #textfield value is replaced with 'Hello read-only page'.
    await expect(textfield).toHaveValue('Hello read-only page');

    // 4. Press Enter while focus is in #textfield.
    await textfield.focus();
    await page.keyboard.press('Enter');

    // expect: Page URL remains https://the-internet.herokuapp.com/readonly (no navigation or form submission).
    await expect(page).toHaveURL('/readonly');

    // expect: #textfield still contains 'Hello read-only page'.
    await expect(textfield).toHaveValue('Hello read-only page');
  });
});
