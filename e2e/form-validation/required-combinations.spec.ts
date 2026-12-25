// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Password, terms and required-field combinations', async ({ page }) => {
    const result = page.locator('#result');
    const submit = page.getByRole('button', { name: 'Create account' });
    const password = page.locator('#password');
    const terms = page.locator('#terms');
    const invalidIds = () =>
      page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id));
    const expectNoErrors = async () => {
      await expect(result).toHaveText('');
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    };

    await test.step("Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', age '30', website 'https://example.com', fi...", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#age').fill('30');
      await page.locator('#website').fill('https://example.com');
      await password.fill('1234567');
      await terms.check();
      await submit.click();

      // expect: #password validity.tooShort is true and validity.valid is false.
      const passwordState = await password.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          tooShort: input.validity.tooShort,
          valid: input.validity.valid,
          message: input.validationMessage,
        };
      });
      expect(passwordState.tooShort).toBe(true);
      expect(passwordState.valid).toBe(false);

      // expect: #password validationMessage is 'Please lengthen this text to 8 characters or more (you are currently using 7 characters).'.
      expect(passwordState.message).toBe(
        'Please lengthen this text to 8 characters or more (you are currently using 7 characters).',
      );

      // expect: document.activeElement is #password, #result remains empty and no .field-error text appears.
      await expect(password).toBeFocused();
      await expectNoErrors();
    });

    await test.step("Navigate to /form_validation again, fill the same valid fields with #password 'password1' but leave #terms unchecked,...", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#age').fill('30');
      await page.locator('#website').fill('https://example.com');
      await password.fill('password1');
      await submit.click();

      // expect: #terms validity.valueMissing is true and validationMessage is 'Please check this box if you want to proceed.'.
      const termsState = await terms.evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          valueMissing: input.validity.valueMissing,
          message: input.validationMessage,
        };
      });
      expect(termsState.valueMissing).toBe(true);
      expect(termsState.message).toBe('Please check this box if you want to proceed.');

      // expect: document.activeElement is #terms, #result remains empty and no .field-error text appears.
      await expect(terms).toBeFocused();
      await expectNoErrors();
    });

    await test.step("Navigate to /form_validation again, fill only #username 'abc' and click 'Create account'.", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await submit.click();

      // expect: #signup :invalid matches exactly email, password and terms.
      expect(await invalidIds()).toEqual(['email', 'password', 'terms']);

      // expect: document.activeElement is #email and #result remains empty.
      await expect(page.locator('#email')).toBeFocused();
      await expect(result).toHaveText('');
    });

    await test.step("Fill #password 'password1' (leaving email and terms empty) and click 'Create account'.", async () => {
      await password.fill('password1');
      await submit.click();

      // expect: #signup :invalid matches exactly email and terms.
      expect(await invalidIds()).toEqual(['email', 'terms']);

      // expect: document.activeElement is #email and #result remains empty.
      await expect(page.locator('#email')).toBeFocused();
      await expect(result).toHaveText('');
    });

    await test.step("Fill #email 'a@b.com' (leaving terms unchecked) and click 'Create account'.", async () => {
      await page.locator('#email').fill('a@b.com');
      await submit.click();

      // expect: #signup :invalid matches exactly terms.
      expect(await invalidIds()).toEqual(['terms']);

      // expect: document.activeElement is #terms and #result remains empty.
      await expect(terms).toBeFocused();
      await expect(result).toHaveText('');
    });

    await test.step("Click the label 'I accept the terms' and then click 'Create account'.", async () => {
      await page.locator('label[for="terms"]').click();

      // expect: Clicking the label checks #terms (checked=true).
      await expect(terms).toBeChecked();

      await submit.click();

      // expect: The form submits and #result becomes 'Account created for abc'.
      await expect(result).toHaveText('Account created for abc');

      // expect: No .field-error text and no aria-invalid attributes remain.
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);
    });
  });
});
