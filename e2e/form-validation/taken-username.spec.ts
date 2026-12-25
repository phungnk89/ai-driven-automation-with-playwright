// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Server-side validation and submission', () => {
  test('Taken usernames are rejected by the server and fixing the username succeeds', async ({
    page,
  }) => {
    const result = page.locator('#result');
    const submit = page.getByRole('button', { name: 'Create account' });
    const username = page.locator('#username');
    const usernameError = page.locator('#username-error');
    const fillValidFields = async (usernameValue: string) => {
      await username.fill(usernameValue);
      await page.locator('#email').fill('a@b.com');
      await page.locator('#age').fill('30');
      await page.locator('#website').fill('https://example.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
    };
    const errorStates = () =>
      page.locator('.field-error').evaluateAll((els) =>
        els.map((el) => ({
          id: el.id,
          text: el.textContent?.trim(),
          display: getComputedStyle(el).display,
        })),
      );

    await test.step("Navigate to /form_validation, fill valid values with #username 'tomsmith' (email 'a@b.com', age '30', website 'https:...", async () => {
      await page.goto('/form_validation');
      await fillValidFields('tomsmith');
      await submit.click();

      // expect: URL remains https://the-internet.herokuapp.com/form_validation.
      await expect(page).toHaveURL('/form_validation');

      // expect: #result shows 'Please fix the errors below'.
      await expect(result).toHaveText('Please fix the errors below');

      // expect: #username-error is visible (display 'block') with text 'Username is already taken'; all other .field-error spans remain empty and hidden.
      await expect(usernameError).toBeVisible();
      await expect(usernameError).toHaveText('Username is already taken');
      expect(await usernameError.evaluate((el) => getComputedStyle(el).display)).toBe('block');
      const states = await errorStates();
      expect(states).toHaveLength(6);
      for (const state of states) {
        if (state.id === 'username-error') {
          expect(state.text).toBe('Username is already taken');
        } else {
          expect(state.text).toBe('');
          expect(state.display).toBe('none');
        }
      }

      // expect: #username has aria-invalid='true' and no other input has aria-invalid.
      await expect(username).toHaveAttribute('aria-invalid', 'true');
      expect(
        await page.locator('[aria-invalid]').evaluateAll((els) => els.map((el) => el.id)),
      ).toEqual(['username']);

      // expect: The entered values remain in the form and the submit button is enabled.
      await expect(username).toHaveValue('tomsmith');
      await expect(page.locator('#email')).toHaveValue('a@b.com');
      await expect(page.locator('#age')).toHaveValue('30');
      await expect(page.locator('#website')).toHaveValue('https://example.com');
      await expect(page.locator('#password')).toHaveValue('password1');
      await expect(page.locator('#terms')).toBeChecked();
      await expect(submit).toBeEnabled();
    });

    await test.step("Change #username to 'freshuser' and click 'Create account'.", async () => {
      await username.fill('freshuser');
      await submit.click();

      // expect: #result becomes 'Account created for freshuser'.
      await expect(result).toHaveText('Account created for freshuser');

      // expect: #username-error is empty and hidden again, and no input has aria-invalid.
      await expect(usernameError).toHaveText('');
      await expect
        .poll(() => usernameError.evaluate((el) => getComputedStyle(el).display))
        .toBe('none');
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);
    });

    await test.step("Navigate to /form_validation in a fresh state, fill valid values with #username 'admin' and click 'Create account'.", async () => {
      await page.goto('/form_validation');
      await fillValidFields('admin');
      await submit.click();

      // expect: #result shows 'Please fix the errors below'.
      await expect(result).toHaveText('Please fix the errors below');

      // expect: #username-error is visible with text 'Username is already taken' and #username has aria-invalid='true'.
      await expect(usernameError).toBeVisible();
      await expect(usernameError).toHaveText('Username is already taken');
      await expect(username).toHaveAttribute('aria-invalid', 'true');

      // expect: #username value remains 'admin' and no navigation occurs.
      await expect(username).toHaveValue('admin');
      await expect(page).toHaveURL('/form_validation');
    });
  });
});
