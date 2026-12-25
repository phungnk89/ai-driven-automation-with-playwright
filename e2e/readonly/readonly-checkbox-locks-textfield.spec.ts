// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Checking the checkbox makes the text field read-only', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/readonly.
    await page.goto('/readonly');
    const checkbox = page.locator('#checkbox');
    const textfield = page.locator('#textfield');

    // expect: #checkbox is unchecked and #textfield is editable with value 'I am editable'.
    await expect(checkbox).not.toBeChecked();
    await expect(textfield).toBeEditable();
    await expect(textfield).toHaveValue('I am editable');

    // 2. Check #checkbox.
    await checkbox.check();

    // expect: #checkbox is checked.
    await expect(checkbox).toBeChecked();

    // expect: #textfield value becomes 'You cannot change me'.
    await expect(textfield).toHaveValue('You cannot change me');

    // expect: #textfield has the readonly attribute and is no longer editable.
    await expect(textfield).toHaveAttribute('readonly', '');
    await expect(textfield).not.toBeEditable();

    // expect: #always-readonly value remains 'You cannot change me' and #disabled value remains 'I am disabled'.
    await expect(page.locator('#always-readonly')).toHaveValue('You cannot change me');
    await expect(page.locator('#disabled')).toHaveValue('I am disabled');

    // 3. Click #textfield, type 'XYZ', and press Backspace.
    await textfield.click();
    await page.keyboard.type('XYZ');
    await page.keyboard.press('Backspace');

    // expect: #textfield value remains 'You cannot change me'.
    await expect(textfield).toHaveValue('You cannot change me');

    // expect: #textfield still has the readonly attribute.
    await expect(textfield).toHaveAttribute('readonly', '');
  });
});
