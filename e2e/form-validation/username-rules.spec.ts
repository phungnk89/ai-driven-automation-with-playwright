// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Username format rules and maximum length', async ({ page }) => {
    const username = page.locator('#username');
    const submit = page.getByRole('button', { name: 'Create account' });
    const usernameState = () =>
      username.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          value: input.value,
          valid: input.validity.valid,
          tooShort: input.validity.tooShort,
          tooLong: input.validity.tooLong,
          patternMismatch: input.validity.patternMismatch,
          validationMessage: input.validationMessage,
        };
      });
    const expectNoErrors = async () => {
      await expect(page.locator('#result')).toHaveText('');
      const errors = await page.locator('.field-error').allTextContents();
      expect(errors.every((text) => text.trim() === '')).toBe(true);
    };

    let state: {
      value: string;
      valid: boolean;
      tooShort: boolean;
      tooLong: boolean;
      patternMismatch: boolean;
      validationMessage: string;
    };

    await test.step("Navigate to /form_validation, fill all other fields with valid values (#email 'a@b.com', #password 'password1', check...", async () => {
      await page.goto('/form_validation');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
      await username.fill('AB');
      await submit.click();

      // expect: #username validity.valid is false and validity.tooShort is true.
      state = await usernameState();
      expect(state.valid).toBe(false);
      expect(state.tooShort).toBe(true);

      // expect: #username validationMessage is 'Please match the requested format.' and focus moves to #username.
      expect(state.validationMessage).toBe('Please match the requested format.');
      await expect(username).toBeFocused();

      // expect: #username is the only invalid field, #result remains empty and no .field-error text appears.
      expect(
        await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(['username']);
      await expectNoErrors();
    });

    await test.step("Navigate to /form_validation again, fill #username with 'Abc' and click 'Create account'.", async () => {
      await page.goto('/form_validation');
      await username.fill('Abc');
      await submit.click();

      // expect: #username validity.patternMismatch is true and validity.valid is false.
      state = await usernameState();
      expect(state.patternMismatch).toBe(true);
      expect(state.valid).toBe(false);

      // expect: #username validationMessage is 'Please match the requested format.' and focus is on #username.
      expect(state.validationMessage).toBe('Please match the requested format.');
      await expect(username).toBeFocused();

      // expect: #result remains empty.
      await expect(page.locator('#result')).toHaveText('');
    });

    await test.step("Navigate to /form_validation again, fill #username with 'abc_def' and click 'Create account'.", async () => {
      await page.goto('/form_validation');
      await username.fill('abc_def');
      await submit.click();

      // expect: #username validity.patternMismatch is true and validationMessage is 'Please match the requested format.'.
      state = await usernameState();
      expect(state.patternMismatch).toBe(true);
      expect(state.validationMessage).toBe('Please match the requested format.');

      // expect: #result remains empty.
      await expect(page.locator('#result')).toHaveText('');
    });

    await test.step("Navigate to /form_validation again and fill #username with 25 'a' characters.", async () => {
      await page.goto('/form_validation');
      await username.fill('a'.repeat(25));

      // expect: #username value is truncated to 20 characters ('a' repeated 20 times).
      await expect(username).toHaveValue('a'.repeat(20));

      // expect: #username validity.valid is true and validity.tooLong is false.
      state = await usernameState();
      expect(state.valid).toBe(true);
      expect(state.tooLong).toBe(false);
    });

    await test.step("Clear #username and type 25 'b' characters with pressSequentially.", async () => {
      await username.fill('');
      await username.pressSequentially('b'.repeat(25));

      // expect: #username value length is 20 characters and validity.valid is true.
      state = await usernameState();
      expect(state.value).toBe('b'.repeat(20));
      expect(state.value).toHaveLength(20);
      expect(state.valid).toBe(true);
    });
  });
});
