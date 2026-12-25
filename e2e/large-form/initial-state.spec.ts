// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and form controls', () => {
  test('Fresh form defaults and field inventory', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/large_form.', async () => {
      await page.goto('/large_form');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Large Form' is visible.
      await expect(page.getByRole('heading', { name: 'Large Form', level: 3 })).toBeVisible();

      // expect: Fieldset legends 'Account', 'Details', 'Preferences' and 'Terms' are visible in order.
      const legends = page.locator('fieldset legend');
      await expect(legends).toHaveCount(4);
      await expect(legends).toHaveText(['Account', 'Details', 'Preferences', 'Terms']);
      for (let i = 0; i < 4; i++) {
        await expect(legends.nth(i)).toBeVisible();
      }

      // expect: `#large-form` has `action="/large_form"` and `method="post"`, and `novalidate` is false.
      const form = page.locator('#large-form');
      await expect(form).toHaveAttribute('action', '/large_form');
      await expect(form).toHaveAttribute('method', 'post');
      expect(
        await form.evaluate((element) => {
          const formElement = element as HTMLFormElement;
          return formElement.noValidate || formElement.hasAttribute('novalidate');
        }),
      ).toBe(false);
    });

    await test.step('Check Account and Details defaults.', async () => {
      // expect: `#first-name`, `#last-name`, `input[name="email"]`, `input[name="password"]`, `input[name="nickname"]`, `#birthday`, `input[name="age"]`, `#bio` are visible, enabled and empty.
      const defaultEmptyFields = [
        page.locator('#first-name'),
        page.locator('#last-name'),
        page.locator('input[name="email"]'),
        page.locator('input[name="password"]'),
        page.locator('input[name="nickname"]'),
        page.locator('#birthday'),
        page.locator('input[name="age"]'),
        page.locator('#bio'),
      ];
      for (const field of defaultEmptyFields) {
        await expect(field).toBeVisible();
        await expect(field).toBeEnabled();
        await expect(field).toHaveValue('');
      }

      // expect: `input[name="nickname"]` has placeholder 'Nickname (optional)'.
      await expect(page.locator('input[name="nickname"]')).toHaveAttribute(
        'placeholder',
        'Nickname (optional)',
      );

      // expect: `#country` value is '' with options 'Choose a country', 'Argentina', 'Germany', 'India', 'United States' (values '', 'ar', 'de', 'in', 'us').
      const country = page.locator('#country');
      await expect(country).toHaveValue('');
      const countryOptions = await country.locator('option').evaluateAll((options) =>
        options.map((option) => ({
          text: (option.textContent ?? '').trim(),
          value: (option as HTMLOptionElement).value,
        })),
      );
      expect(countryOptions).toEqual([
        { text: 'Choose a country', value: '' },
        { text: 'Argentina', value: 'ar' },
        { text: 'Germany', value: 'de' },
        { text: 'India', value: 'in' },
        { text: 'United States', value: 'us' },
      ]);

      // expect: `select[name="languages[]"]` is a multiple select with options 'English', 'German', 'Hindi', 'Spanish' and none selected.
      const languages = page.locator('select[name="languages[]"]');
      expect(await languages.evaluate((element) => (element as HTMLSelectElement).multiple)).toBe(
        true,
      );
      const languageOptions = await languages.locator('option').evaluateAll((options) =>
        options.map((option) => ({
          text: (option.textContent ?? '').trim(),
          value: (option as HTMLOptionElement).value,
        })),
      );
      expect(languageOptions).toEqual([
        { text: 'English', value: 'English' },
        { text: 'German', value: 'German' },
        { text: 'Hindi', value: 'Hindi' },
        { text: 'Spanish', value: 'Spanish' },
      ]);
      expect(
        await languages.evaluate(
          (element) => (element as HTMLSelectElement).selectedOptions.length,
        ),
      ).toBe(0);
    });

    await test.step('Check Preferences and Terms defaults.', async () => {
      // expect: Radio `input[name="contact"][value="email"]` is checked; `phone` and `none` are unchecked.
      await expect(page.locator('input[name="contact"][value="email"]')).toBeChecked();
      await expect(page.locator('input[name="contact"][value="phone"]')).not.toBeChecked();
      await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();

      // expect: All three `input[name="interests[]"]` checkboxes (`testing`, `automation`, `devops`) are unchecked.
      const interests = page.locator('input[name="interests[]"]');
      await expect(interests).toHaveCount(3);
      expect(
        await interests.evaluateAll((inputs) =>
          inputs.map((input) => (input as HTMLInputElement).value),
        ),
      ).toEqual(['testing', 'automation', 'devops']);
      for (let i = 0; i < 3; i++) {
        await expect(interests.nth(i)).not.toBeChecked();
      }

      // expect: `#experience` has min '0', max '30', value '5', and `#experience-value` shows '5'.
      const experience = page.locator('#experience');
      await expect(experience).toHaveAttribute('min', '0');
      await expect(experience).toHaveAttribute('max', '30');
      await expect(experience).toHaveValue('5');
      await expect(page.locator('#experience-value')).toHaveText('5');

      // expect: `input[name="color"]` value is '#e2231a'.
      await expect(page.locator('input[name="color"]')).toHaveValue('#e2231a');

      // expect: `#terms` is unchecked and has value 'accepted'.
      const terms = page.locator('#terms');
      await expect(terms).not.toBeChecked();
      await expect(terms).toHaveAttribute('value', 'accepted');

      // expect: Hidden input `input[name="form_id"]` has value 'large-form'.
      await expect(page.locator('input[name="form_id"]')).toHaveValue('large-form');

      // expect: Buttons 'Submit' (type submit, id `submit`) and 'Reset' (type reset) are visible and enabled.
      const submitButton = page.locator('#submit');
      await expect(submitButton).toBeVisible();
      await expect(submitButton).toBeEnabled();
      await expect(submitButton).toHaveText('Submit');
      await expect(submitButton).toHaveAttribute('type', 'submit');
      const resetButton = page.locator('#large-form button[type="reset"]');
      await expect(resetButton).toBeVisible();
      await expect(resetButton).toBeEnabled();
      await expect(resetButton).toHaveText('Reset');
      await expect(resetButton).toHaveAttribute('type', 'reset');
    });
  });
});
