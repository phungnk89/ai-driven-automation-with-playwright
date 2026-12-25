// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side validation', () => {
  test('Initial form state and field attributes', async ({ page }) => {
    let username: import('@playwright/test').Locator;
    let email: import('@playwright/test').Locator;
    let age: import('@playwright/test').Locator;
    let website: import('@playwright/test').Locator;
    let password: import('@playwright/test').Locator;
    let terms: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/form_validation.', async () => {
      await page.goto('/form_validation');

      // expect: Page title is 'The Internet' and heading level 3 'Form Validation' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Form Validation', level: 3 })).toBeVisible();

      // expect: An explanatory paragraph mentions browser checks and that usernames 'tomsmith' and 'admin' are taken.
      const paragraph = page.locator('.example p').first();
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText('browser checks');
      await expect(paragraph).toContainText('tomsmith');
      await expect(paragraph).toContainText('admin');
      await expect(paragraph).toContainText('taken');
    });

    await test.step('Inspect form#signup and its inputs.', async () => {
      const form = page.locator('form#signup');

      // expect: form#signup has action '/form_validation' and method 'post'.
      await expect(form).toHaveAttribute('action', '/form_validation');
      await expect(form).toHaveAttribute('method', 'post');

      // expect: #username is type 'text' with required=true, minlength '3', maxlength '20', pattern '[a-z0-9]+' and is empty.
      username = page.locator('#username');
      await expect(username).toHaveAttribute('type', 'text');
      await expect(username).toHaveAttribute('required', '');
      await expect(username).toHaveAttribute('minlength', '3');
      await expect(username).toHaveAttribute('maxlength', '20');
      await expect(username).toHaveAttribute('pattern', '[a-z0-9]+');
      await expect(username).toHaveValue('');
      expect(await username.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

      // expect: #email is type 'email' with required=true and is empty.
      email = page.locator('#email');
      await expect(email).toHaveAttribute('type', 'email');
      await expect(email).toHaveAttribute('required', '');
      await expect(email).toHaveValue('');
      expect(await email.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

      // expect: #age is type 'number' with min '18', max '120', not required and empty.
      age = page.locator('#age');
      await expect(age).toHaveAttribute('type', 'number');
      await expect(age).toHaveAttribute('min', '18');
      await expect(age).toHaveAttribute('max', '120');
      await expect(age).toHaveValue('');
      expect(await age.evaluate((el) => (el as HTMLInputElement).required)).toBe(false);

      // expect: #website is type 'url', not required, empty, with placeholder 'https://'.
      website = page.locator('#website');
      await expect(website).toHaveAttribute('type', 'url');
      await expect(website).toHaveValue('');
      await expect(website).toHaveAttribute('placeholder', 'https://');
      expect(await website.evaluate((el) => (el as HTMLInputElement).required)).toBe(false);

      // expect: #password is type 'password' with required=true, minlength '8' and is empty.
      password = page.locator('#password');
      await expect(password).toHaveAttribute('type', 'password');
      await expect(password).toHaveAttribute('required', '');
      await expect(password).toHaveAttribute('minlength', '8');
      await expect(password).toHaveValue('');
      expect(await password.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

      // expect: #terms is type 'checkbox', required=true and unchecked.
      terms = page.locator('#terms');
      await expect(terms).toHaveAttribute('type', 'checkbox');
      await expect(terms).toHaveAttribute('required', '');
      await expect(terms).not.toBeChecked();
      expect(await terms.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

      // expect: The labels 'Username (lowercase letters and digits, 3 to 20)', 'Email', 'Age (18 to 120)', 'Website (optional)', 'Password (at least 8 characters)' and 'I accept the terms' are visible.
      for (const labelText of [
        'Username (lowercase letters and digits, 3 to 20)',
        'Email',
        'Age (18 to 120)',
        'Website (optional)',
        'Password (at least 8 characters)',
        'I accept the terms',
      ]) {
        await expect(page.getByText(labelText, { exact: true })).toBeVisible();
      }
    });

    await test.step('Inspect the error and result elements.', async () => {
      // expect: All six spans .field-error (#username-error, #email-error, #age-error, #website-error, #password-error, #terms-error) exist with empty text and computed display 'none'.
      const errorIds = [
        'username-error',
        'email-error',
        'age-error',
        'website-error',
        'password-error',
        'terms-error',
      ];
      await expect(page.locator('.field-error')).toHaveCount(6);
      for (const id of errorIds) {
        const errorSpan = page.locator('#' + id);
        await expect(errorSpan).toHaveCount(1);
        await expect(errorSpan).toHaveText('');
        expect(await errorSpan.evaluate((el) => getComputedStyle(el).display)).toBe('none');
      }

      // expect: #result has role 'status' and is empty.
      const result = page.locator('#result');
      await expect(result).toHaveAttribute('role', 'status');
      await expect(result).toHaveText('');

      // expect: No input has an aria-invalid attribute.
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);

      // expect: A visible submit button 'Create account' exists and is enabled.
      const submit = page.getByRole('button', { name: 'Create account' });
      await expect(submit).toBeVisible();
      await expect(submit).toBeEnabled();

      // expect: Native validity is invalid (valueMissing) for #username, #email, #password and #terms, and valid for #age and #website.
      const validity = await page.evaluate(() => {
        const ids = ['username', 'email', 'age', 'website', 'password', 'terms'];
        return Object.fromEntries(
          ids.map((id) => {
            const input = document.getElementById(id) as HTMLInputElement;
            return [id, { valid: input.validity.valid, valueMissing: input.validity.valueMissing }];
          }),
        );
      });
      expect(validity.username).toEqual({ valid: false, valueMissing: true });
      expect(validity.email).toEqual({ valid: false, valueMissing: true });
      expect(validity.password).toEqual({ valid: false, valueMissing: true });
      expect(validity.terms).toEqual({ valid: false, valueMissing: true });
      expect(validity.age).toEqual({ valid: true, valueMissing: false });
      expect(validity.website).toEqual({ valid: true, valueMissing: false });
    });
  });
});
