// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Email and optional website format validation', async ({ page }) => {
    const submit = page.getByRole('button', { name: 'Create account' });
    const result = page.locator('#result');

    await test.step("Navigate to /form_validation, fill #username 'abc', #email 'not-an-email', #password 'password1', check #terms and cl...", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('not-an-email');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
      await submit.click();

      // expect: #email validity.typeMismatch is true and validity.valid is false.
      const emailState = await page.locator('#email').evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          typeMismatch: input.validity.typeMismatch,
          valid: input.validity.valid,
          message: input.validationMessage,
        };
      });
      expect(emailState.typeMismatch).toBe(true);
      expect(emailState.valid).toBe(false);

      // expect: #email validationMessage mentions that an '@' is missing.
      expect(emailState.message).toContain('@');
      expect(emailState.message.toLowerCase()).toContain('missing');

      // expect: document.activeElement is #email and #email is the only invalid field.
      await expect(page.locator('#email')).toBeFocused();
      expect(
        await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(['email']);

      // expect: #result remains empty and all .field-error spans remain empty.
      await expect(result).toHaveText('');
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    });

    await test.step("Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', #website 'notaurl', #password 'password1'...", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#website').fill('notaurl');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
      await submit.click();

      // expect: #website validity.typeMismatch is true and validity.valid is false.
      const websiteState = await page.locator('#website').evaluate((el) => {
        const input = el as HTMLInputElement;
        return {
          typeMismatch: input.validity.typeMismatch,
          valid: input.validity.valid,
          message: input.validationMessage,
        };
      });
      expect(websiteState.typeMismatch).toBe(true);
      expect(websiteState.valid).toBe(false);

      // expect: #website validationMessage is 'Please enter a URL.'.
      expect(websiteState.message).toBe('Please enter a URL.');

      // expect: document.activeElement is #website, #result remains empty and no .field-error text appears.
      await expect(page.locator('#website')).toBeFocused();
      await expect(result).toHaveText('');
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    });

    await test.step("Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', leave optional #website and #age empty, f...", async () => {
      await page.goto('/form_validation');
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
      await submit.click();

      // expect: The form submits and #result becomes 'Account created for abc'.
      await expect(result).toHaveText('Account created for abc');

      // expect: No field is invalid and no .field-error text appears.
      await expect(page.locator('#signup :invalid')).toHaveCount(0);
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    });
  });
});
