// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Editable text field accepts typing and fill', async ({ page }) => {
    let textfield: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
      await page.goto('/readonly');
      textfield = page.locator('#textfield');

      // expect: #textfield has value 'I am editable' and is editable.
      await expect(textfield).toHaveValue('I am editable');
      await expect(textfield).toBeEditable();
    });

    await test.step("Click #textfield and type 'XYZ' with the keyboard.", async () => {
      await textfield.click();
      await page.keyboard.type('XYZ');

      // expect: #textfield is focused.
      await expect(textfield).toBeFocused();

      // expect: #textfield value becomes 'I am editableXYZ' (typing inserts at the caret).
      await expect(textfield).toHaveValue('I am editableXYZ');
    });

    await test.step("Fill #textfield with 'Hello read-only page'.", async () => {
      await textfield.fill('Hello read-only page');

      // expect: #textfield value is replaced with 'Hello read-only page'.
      await expect(textfield).toHaveValue('Hello read-only page');
    });

    await test.step('Press Enter while focus is in #textfield.', async () => {
      await textfield.focus();
      await page.keyboard.press('Enter');

      // expect: Page URL remains https://the-internet.herokuapp.com/readonly (no navigation or form submission).
      await expect(page).toHaveURL('/readonly');

      // expect: #textfield still contains 'Hello read-only page'.
      await expect(textfield).toHaveValue('Hello read-only page');
    });
  });
});
