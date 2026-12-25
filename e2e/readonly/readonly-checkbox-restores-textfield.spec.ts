// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Unchecking the checkbox restores the editable text field', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/readonly.
    await page.goto('/readonly');
    const checkbox = page.locator('#checkbox');
    const textfield = page.locator('#textfield');
    const alwaysReadonly = page.locator('#always-readonly');
    const disabled = page.locator('#disabled');

    // expect: #checkbox is unchecked and #textfield has value 'I am editable'.
    await expect(checkbox).not.toBeChecked();
    await expect(textfield).toHaveValue('I am editable');

    // 2. Check #checkbox, then uncheck #checkbox.
    await checkbox.check();

    // expect: After checking, #textfield has value 'You cannot change me' and the readonly attribute.
    await expect(textfield).toHaveValue('You cannot change me');
    await expect(textfield).toHaveAttribute('readonly', '');

    await checkbox.uncheck();

    // expect: After unchecking, #checkbox is unchecked.
    await expect(checkbox).not.toBeChecked();

    // expect: #textfield value is restored to 'I am editable' and the readonly attribute is removed.
    await expect(textfield).toHaveValue('I am editable');
    expect(await textfield.evaluate((el) => el.hasAttribute('readonly'))).toBe(false);

    // expect: #textfield is editable again and can be filled with 'edited after uncheck'.
    await expect(textfield).toBeEditable();
    await textfield.fill('edited after uncheck');
    await expect(textfield).toHaveValue('edited after uncheck');

    // expect: #always-readonly and #disabled still retain their original values and read-only/disabled states.
    await expect(alwaysReadonly).toHaveValue('You cannot change me');
    await expect(alwaysReadonly).toHaveAttribute('readonly', '');
    await expect(alwaysReadonly).toBeEnabled();
    await expect(alwaysReadonly).not.toBeEditable();
    await expect(disabled).toHaveValue('I am disabled');
    await expect(disabled).toHaveAttribute('disabled', '');
    await expect(disabled).toBeDisabled();
  });
});
