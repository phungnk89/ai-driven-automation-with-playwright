// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From readonly-always-readonly.spec.ts
test.describe('readonly-always-readonly', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Always read-only field rejects edits while remaining focusable', async ({
      page,
    }) => {
      let alwaysReadonly: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        alwaysReadonly = page.locator('#always-readonly');

        // expect: #always-readonly has value 'You cannot change me', the readonly attribute, is enabled, and is not editable.
        await expect(alwaysReadonly).toHaveValue('You cannot change me');
        await expect(alwaysReadonly).toHaveAttribute('readonly', '');
        await expect(alwaysReadonly).toBeEnabled();
        await expect(alwaysReadonly).not.toBeEditable();
      });

      await test.step('Click #always-readonly.', async () => {
        await alwaysReadonly.click();

        // expect: #always-readonly receives focus (document.activeElement is the input).
        await expect(alwaysReadonly).toBeFocused();
        expect(
          await page.evaluate(
            () => document.activeElement === document.getElementById('always-readonly'),
          ),
        ).toBe(true);
      });

      await test.step("Type 'XYZ', press Backspace, select all with ControlOrMeta+A, and type 'Z'.", async () => {
        await page.keyboard.type('XYZ');

        // expect: #always-readonly value remains 'You cannot change me' after every keypress.
        await expect(alwaysReadonly).toHaveValue('You cannot change me');

        await page.keyboard.press('Backspace');
        await expect(alwaysReadonly).toHaveValue('You cannot change me');

        await page.keyboard.press('ControlOrMeta+A');
        await expect(alwaysReadonly).toHaveValue('You cannot change me');

        await page.keyboard.type('Z');
        await expect(alwaysReadonly).toHaveValue('You cannot change me');

        // expect: The input remains enabled and read-only.
        await expect(alwaysReadonly).toBeEnabled();
        await expect(alwaysReadonly).toHaveAttribute('readonly', '');
      });

      await test.step("Verify the label association by clicking the 'Always read-only' label.", async () => {
        await page.locator('label[for="always-readonly"]').click();

        // expect: #always-readonly receives focus from the label click.
        await expect(alwaysReadonly).toBeFocused();
      });
    });
  });
});

// From readonly-checkbox-locks-textfield.spec.ts
test.describe('readonly-checkbox-locks-textfield', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Checking the checkbox makes the text field read-only', async ({ page }) => {
      let checkbox: import('@playwright/test').Locator;
      let textfield: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        checkbox = page.locator('#checkbox');
        textfield = page.locator('#textfield');

        // expect: #checkbox is unchecked and #textfield is editable with value 'I am editable'.
        await expect(checkbox).not.toBeChecked();
        await expect(textfield).toBeEditable();
        await expect(textfield).toHaveValue('I am editable');
      });

      await test.step('Check #checkbox.', async () => {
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
      });

      await test.step("Click #textfield, type 'XYZ', and press Backspace.", async () => {
        await textfield.click();
        await page.keyboard.type('XYZ');
        await page.keyboard.press('Backspace');

        // expect: #textfield value remains 'You cannot change me'.
        await expect(textfield).toHaveValue('You cannot change me');

        // expect: #textfield still has the readonly attribute.
        await expect(textfield).toHaveAttribute('readonly', '');
      });
    });
  });
});

// From readonly-checkbox-restores-textfield.spec.ts
test.describe('readonly-checkbox-restores-textfield', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Unchecking the checkbox restores the editable text field', async ({
      page,
    }) => {
      let checkbox: import('@playwright/test').Locator;
      let textfield: import('@playwright/test').Locator;
      let alwaysReadonly: import('@playwright/test').Locator;
      let disabled: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        checkbox = page.locator('#checkbox');
        textfield = page.locator('#textfield');
        alwaysReadonly = page.locator('#always-readonly');
        disabled = page.locator('#disabled');

        // expect: #checkbox is unchecked and #textfield has value 'I am editable'.
        await expect(checkbox).not.toBeChecked();
        await expect(textfield).toHaveValue('I am editable');
      });

      await test.step('Check #checkbox, then uncheck #checkbox.', async () => {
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
  });
});

// From readonly-clear-and-retype.spec.ts
test.describe('readonly-clear-and-retype', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Clearing the editable text field and retyping', async ({ page }) => {
      let textfield: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        textfield = page.locator('#textfield');

        // expect: #textfield has value 'I am editable'.
        await expect(textfield).toHaveValue('I am editable');
      });

      await test.step('Click #textfield, select all with ControlOrMeta+A, and press Backspace.', async () => {
        await textfield.click();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Backspace');

        // expect: #textfield value is empty ('').
        await expect(textfield).toHaveValue('');

        // expect: #textfield remains editable.
        await expect(textfield).toBeEditable();
      });

      await test.step("Type 'fresh value' into the empty field.", async () => {
        await page.keyboard.type('fresh value');

        // expect: #textfield value becomes 'fresh value'.
        await expect(textfield).toHaveValue('fresh value');
      });

      await test.step("Clear the field with fill('').", async () => {
        await textfield.fill('');

        // expect: #textfield value is empty again.
        await expect(textfield).toHaveValue('');

        // expect: Other inputs still show their initial values: #always-readonly is 'You cannot change me' and #disabled is 'I am disabled'.
        await expect(page.locator('#always-readonly')).toHaveValue('You cannot change me');
        await expect(page.locator('#disabled')).toHaveValue('I am disabled');
      });
    });
  });
});

// From readonly-disabled-input.spec.ts
test.describe('readonly-disabled-input', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Disabled field cannot be focused, edited, or tabbed to', async ({ page }) => {
      let disabled: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        disabled = page.locator('#disabled');

        // expect: #disabled has value 'I am disabled', is disabled, is not read-only (readOnly false), and is not editable.
        await expect(disabled).toHaveValue('I am disabled');
        await expect(disabled).toBeDisabled();
        expect(await disabled.evaluate((el) => (el as HTMLInputElement).readOnly)).toBe(false);
        await expect(disabled).not.toBeEditable();
      });

      await test.step("Attempt to click #disabled with { force: true } and then type 'XYZ'.", async () => {
        // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
        await disabled.click({ force: true });
        await page.keyboard.type('XYZ');

        // expect: #disabled does not receive focus (document.activeElement is not the input).
        expect(
          await page.evaluate(() => document.activeElement === document.getElementById('disabled')),
        ).toBe(false);

        // expect: #disabled value remains 'I am disabled'.
        await expect(disabled).toHaveValue('I am disabled');
      });

      await test.step('Focus #textfield and press Tab.', async () => {
        await page.locator('#textfield').focus();
        await page.keyboard.press('Tab');

        // expect: Focus moves to #always-readonly; #disabled is skipped in the Tab order.
        await expect(page.locator('#always-readonly')).toBeFocused();
        await expect(disabled).not.toBeFocused();
      });

      await test.step('Verify the disabled field\'s label text is present via label[for="disabled"].', async () => {
        // expect: Label text is 'Disabled (not the same as read-only)'.
        await expect(page.locator('label[for="disabled"]')).toHaveText(
          'Disabled (not the same as read-only)',
        );
      });
    });
  });
});

// From readonly-editable-input.spec.ts
test.describe('readonly-editable-input', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Editable text field accepts typing and fill', async ({ page }) => {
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
});

// From readonly-initial-state.spec.ts
test.describe('readonly-initial-state', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Initial state of the read-only form', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/readonly (fresh page load).', async () => {
        await page.goto('/readonly');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Read-only Inputs' is visible.
        await expect(
          page.getByRole('heading', { name: 'Read-only Inputs', level: 3 }),
        ).toBeVisible();

        // expect: The form #readonly is present and contains exactly four input elements.
        const form = page.locator('form#readonly');
        await expect(form).toHaveCount(1);
        await expect(form.locator('input')).toHaveCount(4);
      });

      await test.step('Inspect each input and its initial state.', async () => {
        const checkbox = page.locator('#checkbox');
        const textfield = page.locator('#textfield');
        const alwaysReadonly = page.locator('#always-readonly');
        const disabled = page.locator('#disabled');

        // expect: #checkbox is visible, enabled, unchecked, and associated with the label text 'Text field is read-only'.
        await expect(checkbox).toBeVisible();
        await expect(checkbox).toBeEnabled();
        await expect(checkbox).not.toBeChecked();
        await expect(page.locator('label[for="checkbox"]')).toHaveText('Text field is read-only');
        await expect(page.getByLabel('Text field is read-only')).toHaveAttribute('id', 'checkbox');

        // expect: #textfield has value 'I am editable', has no readonly attribute, is editable and enabled.
        await expect(textfield).toHaveValue('I am editable');
        expect(await textfield.evaluate((el) => el.hasAttribute('readonly'))).toBe(false);
        await expect(textfield).toBeEditable();
        await expect(textfield).toBeEnabled();

        // expect: #always-readonly has value 'You cannot change me', has the readonly attribute, is enabled and not editable, and its label is 'Always read-only'.
        await expect(alwaysReadonly).toHaveValue('You cannot change me');
        await expect(alwaysReadonly).toHaveAttribute('readonly', '');
        await expect(alwaysReadonly).toBeEnabled();
        await expect(alwaysReadonly).not.toBeEditable();
        await expect(page.locator('label[for="always-readonly"]')).toHaveText('Always read-only');

        // expect: #disabled has value 'I am disabled', has the disabled attribute, is disabled and not editable, is not read-only (readOnly false), and its label is 'Disabled (not the same as read-only)'.
        await expect(disabled).toHaveValue('I am disabled');
        await expect(disabled).toHaveAttribute('disabled', '');
        await expect(disabled).toBeDisabled();
        await expect(disabled).not.toBeEditable();
        expect(await disabled.evaluate((el) => (el as HTMLInputElement).readOnly)).toBe(false);
        await expect(page.locator('label[for="disabled"]')).toHaveText(
          'Disabled (not the same as read-only)',
        );
      });
    });
  });
});

// From readonly-reload-reset.spec.ts
test.describe('readonly-reload-reset', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Reload resets checkbox-driven state and values', async ({ page }) => {
      let checkbox: import('@playwright/test').Locator;
      let textfield: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly.', async () => {
        await page.goto('/readonly');
        checkbox = page.locator('#checkbox');
        textfield = page.locator('#textfield');

        // expect: #checkbox is unchecked and #textfield is editable with value 'I am editable'.
        await expect(checkbox).not.toBeChecked();
        await expect(textfield).toBeEditable();
        await expect(textfield).toHaveValue('I am editable');
      });

      await test.step('Check #checkbox and fill #textfield if possible, then verify the locked state.', async () => {
        await checkbox.check();
        let fillFailed = false;
        try {
          await textfield.fill('attempted edit', { timeout: 1500 });
        } catch {
          fillFailed = true;
        }
        expect(fillFailed).toBe(true);

        // expect: #checkbox is checked, #textfield has value 'You cannot change me' and the readonly attribute.
        await expect(checkbox).toBeChecked();
        await expect(textfield).toHaveValue('You cannot change me');
        await expect(textfield).toHaveAttribute('readonly', '');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #checkbox is unchecked again.
        await expect(checkbox).not.toBeChecked();

        // expect: #textfield value is 'I am editable', has no readonly attribute, and is editable.
        await expect(textfield).toHaveValue('I am editable');
        expect(await textfield.evaluate((el) => el.hasAttribute('readonly'))).toBe(false);
        await expect(textfield).toBeEditable();

        // expect: #always-readonly value is 'You cannot change me' and it still has the readonly attribute.
        const alwaysReadonly = page.locator('#always-readonly');
        await expect(alwaysReadonly).toHaveValue('You cannot change me');
        await expect(alwaysReadonly).toHaveAttribute('readonly', '');

        // expect: #disabled value is 'I am disabled' and it is still disabled.
        const disabled = page.locator('#disabled');
        await expect(disabled).toHaveValue('I am disabled');
        await expect(disabled).toBeDisabled();
      });
    });
  });
});

// From readonly-tab-order-labels.spec.ts
test.describe('readonly-tab-order-labels', () => {
  test.describe('Read-only Inputs', () => {
    test('@regression Tab order and label associations of the form controls', async ({ page }) => {
      let label: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/readonly and press Tab repeatedly from the top of the page.', async () => {
        await page.goto('/readonly');

        // expect: First Tab focuses the 'Skip to content' link.
        await page.keyboard.press('Tab');
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

        // expect: Second Tab focuses the home link with aria-label 'The Internet: home'.
        await page.keyboard.press('Tab');
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeFocused();

        // expect: Third Tab focuses #checkbox.
        await page.keyboard.press('Tab');
        await expect(page.locator('#checkbox')).toBeFocused();

        // expect: Fourth Tab focuses #textfield.
        await page.keyboard.press('Tab');
        await expect(page.locator('#textfield')).toBeFocused();

        // expect: Fifth Tab focuses #always-readonly.
        await page.keyboard.press('Tab');
        await expect(page.locator('#always-readonly')).toBeFocused();

        // expect: #disabled never receives focus; subsequent Tab reaches footer links 'Elemental Selenium' and 'Sauce Labs'.
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('disabled');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeFocused();

        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('disabled');
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeFocused();
      });

      await test.step('Click the label \'Text field is read-only\' (label[for="checkbox"]).', async () => {
        label = page.locator('label[for="checkbox"]');
        await label.click();

        // expect: #checkbox becomes checked and #textfield becomes read-only with value 'You cannot change me'.
        await expect(page.locator('#checkbox')).toBeChecked();
        await expect(page.locator('#textfield')).toHaveAttribute('readonly', '');
        await expect(page.locator('#textfield')).toHaveValue('You cannot change me');
      });

      await test.step('Click the same label again.', async () => {
        await label.click();

        // expect: #checkbox becomes unchecked and #textfield becomes editable with value 'I am editable'.
        await expect(page.locator('#checkbox')).not.toBeChecked();
        await expect(page.locator('#textfield')).toBeEditable();
        await expect(page.locator('#textfield')).toHaveValue('I am editable');
      });

      await test.step("Verify getByLabel('Text field is read-only') resolves to #checkbox and getByLabel('Always read-only') resolves to #al...", async () => {
        // expect: Both label associations are present and unique.
        await expect(page.getByLabel('Text field is read-only')).toHaveCount(1);
        await expect(page.getByLabel('Text field is read-only')).toHaveAttribute('id', 'checkbox');
        await expect(page.getByLabel('Always read-only')).toHaveCount(1);
        await expect(page.getByLabel('Always read-only')).toHaveAttribute('id', 'always-readonly');
      });
    });
  });
});
