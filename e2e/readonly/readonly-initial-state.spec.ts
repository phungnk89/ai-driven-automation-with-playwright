// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Initial state of the read-only form', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/readonly (fresh page load).', async () => {
      await page.goto('/readonly');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Read-only Inputs' is visible.
      await expect(page.getByRole('heading', { name: 'Read-only Inputs', level: 3 })).toBeVisible();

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
