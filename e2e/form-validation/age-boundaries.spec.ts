// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Age range, boundary values and step validation', async ({ page }) => {
    const age = page.locator('#age');
    const result = page.locator('#result');
    const submit = page.getByRole('button', { name: 'Create account' });
    const fillValidFields = async (ageValue?: string) => {
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
      if (ageValue !== undefined) {
        await age.fill(ageValue);
      }
    };
    const ageState = () =>
      age.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          value: input.value,
          valid: input.validity.valid,
          rangeUnderflow: input.validity.rangeUnderflow,
          rangeOverflow: input.validity.rangeOverflow,
          stepMismatch: input.validity.stepMismatch,
          validationMessage: input.validationMessage,
        };
      });
    const expectNoErrors = async () => {
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    };

    let state: {
      value: string;
      valid: boolean;
      rangeUnderflow: boolean;
      rangeOverflow: boolean;
      stepMismatch: boolean;
      validationMessage: string;
    };

    await test.step("Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', password 'password1', check #terms, fill #a...", async () => {
      await page.goto('/form_validation');
      await fillValidFields('17');
      await submit.click();

      // expect: #age validity.rangeUnderflow is true and validity.valid is false.
      state = await ageState();
      expect(state.rangeUnderflow).toBe(true);
      expect(state.valid).toBe(false);

      // expect: #age validationMessage is 'Value must be greater than or equal to 18.' and document.activeElement is #age.
      expect(state.validationMessage).toBe('Value must be greater than or equal to 18.');
      await expect(age).toBeFocused();

      // expect: #result remains empty and no .field-error text appears.
      await expect(result).toHaveText('');
      await expectNoErrors();
    });

    await test.step("Navigate to /form_validation again with the same valid fields, fill #age with '121' and click 'Create account'.", async () => {
      await page.goto('/form_validation');
      await fillValidFields('121');
      await submit.click();

      // expect: #age validity.rangeOverflow is true and validity.valid is false.
      state = await ageState();
      expect(state.rangeOverflow).toBe(true);
      expect(state.valid).toBe(false);

      // expect: #age validationMessage is 'Value must be less than or equal to 120.' and document.activeElement is #age.
      expect(state.validationMessage).toBe('Value must be less than or equal to 120.');
      await expect(age).toBeFocused();

      // expect: #result remains empty.
      await expect(result).toHaveText('');
    });

    await test.step("Navigate to /form_validation again, fill the same valid fields plus #age '18.5'.", async () => {
      await page.goto('/form_validation');
      await fillValidFields('18.5');

      // expect: #age value is '18.5', validity.stepMismatch is true and validity.valid is false.
      state = await ageState();
      expect(state.value).toBe('18.5');
      expect(state.stepMismatch).toBe(true);
      expect(state.valid).toBe(false);

      // expect: #age validationMessage is 'Please enter a valid value. The two nearest valid values are 18 and 19.'.
      expect(state.validationMessage).toBe(
        'Please enter a valid value. The two nearest valid values are 18 and 19.',
      );
    });

    await test.step("Navigate to /form_validation again and type 'abc' into #age with pressSequentially.", async () => {
      await page.goto('/form_validation');
      await age.pressSequentially('abc');

      // expect: #age value remains empty (non-numeric characters are ignored) and validity.valid is true.
      state = await ageState();
      expect(state.value).toBe('');
      expect(state.valid).toBe(true);
    });

    await test.step("Navigate to /form_validation with the valid fields and #age '18', then submit.", async () => {
      await page.goto('/form_validation');
      await fillValidFields('18');
      await submit.click();

      // expect: #age is valid and #result becomes 'Account created for abc'.
      state = await ageState();
      expect(state.valid).toBe(true);
      await expect(result).toHaveText('Account created for abc');
    });

    await test.step("Repeat with a fresh page and #age '120', then submit; then repeat with a fresh page and #age empty, then submit.", async () => {
      await page.goto('/form_validation');
      await fillValidFields('120');
      await submit.click();

      // expect: #age '120' is valid and submission shows 'Account created for abc'.
      state = await ageState();
      expect(state.valid).toBe(true);
      await expect(result).toHaveText('Account created for abc');

      // expect: Empty optional #age is valid and submission shows 'Account created for abc'.
      await page.goto('/form_validation');
      await fillValidFields();
      await submit.click();
      state = await ageState();
      expect(state.value).toBe('');
      expect(state.valid).toBe(true);
      await expect(result).toHaveText('Account created for abc');

      // expect: No .field-error text and no aria-invalid attributes appear in either case.
      await expectNoErrors();
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);
    });
  });
});
