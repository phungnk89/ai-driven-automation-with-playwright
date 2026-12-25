// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Server-side validation and submission', () => {
  test('Successful submission, repeated submission and reload reset', async ({ page }) => {
    const result = page.locator('#result');
    const submit = page.getByRole('button', { name: 'Create account' });
    const expectNoErrorText = async () => {
      const errors = await page.locator('.field-error').evaluateAll((els) =>
        els.map((el) => ({
          text: el.textContent?.trim(),
          display: getComputedStyle(el).display,
        })),
      );
      expect(errors).toHaveLength(6);
      for (const error of errors) {
        expect(error.text).toBe('');
      }
    };

    let username: import('@playwright/test').Locator;

    await test.step("Navigate to /form_validation, fill #username 'alice123', #email 'alice@example.com', #age '30', #website 'https://exa...", async () => {
      await page.goto('/form_validation');
      username = page.locator('#username');
      await username.fill('alice123');
      await page.locator('#email').fill('alice@example.com');
      await page.locator('#age').fill('30');
      await page.locator('#website').fill('https://example.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();

      // expect: All fields have their entered values and #terms is checked.
      await expect(username).toHaveValue('alice123');
      await expect(page.locator('#email')).toHaveValue('alice@example.com');
      await expect(page.locator('#age')).toHaveValue('30');
      await expect(page.locator('#website')).toHaveValue('https://example.com');
      await expect(page.locator('#password')).toHaveValue('password1');
      await expect(page.locator('#terms')).toBeChecked();
    });

    await test.step("Click 'Create account'.", async () => {
      await submit.click();

      // expect: #result shows 'Account created for alice123' (the status region is updated without navigation).
      await expect(result).toHaveText('Account created for alice123');

      // expect: URL remains https://the-internet.herokuapp.com/form_validation.
      await expect(page).toHaveURL('/form_validation');

      // expect: No .field-error span has text and no input has aria-invalid.
      await expectNoErrorText();
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);

      // expect: All entered values are retained in the form and the submit button is enabled.
      await expect(username).toHaveValue('alice123');
      await expect(page.locator('#email')).toHaveValue('alice@example.com');
      await expect(page.locator('#age')).toHaveValue('30');
      await expect(page.locator('#website')).toHaveValue('https://example.com');
      await expect(page.locator('#password')).toHaveValue('password1');
      await expect(page.locator('#terms')).toBeChecked();
      await expect(submit).toBeEnabled();
    });

    await test.step("Change #username to 'bob123' and click 'Create account' again.", async () => {
      await username.fill('bob123');
      await submit.click();

      // expect: #result updates to 'Account created for bob123'.
      await expect(result).toHaveText('Account created for bob123');

      // expect: No error text appears and the other field values are unchanged.
      await expectNoErrorText();
      await expect(page.locator('#email')).toHaveValue('alice@example.com');
      await expect(page.locator('#age')).toHaveValue('30');
      await expect(page.locator('#website')).toHaveValue('https://example.com');
      await expect(page.locator('#password')).toHaveValue('password1');
      await expect(page.locator('#terms')).toBeChecked();
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: All inputs are empty (#terms unchecked).
      await expect(page.locator('#username')).toHaveValue('');
      await expect(page.locator('#email')).toHaveValue('');
      await expect(page.locator('#age')).toHaveValue('');
      await expect(page.locator('#website')).toHaveValue('');
      await expect(page.locator('#password')).toHaveValue('');
      await expect(page.locator('#terms')).not.toBeChecked();

      // expect: #result is empty.
      await expect(page.locator('#result')).toHaveText('');

      // expect: All .field-error spans are empty and hidden, and no input has aria-invalid.
      const errors = await page.locator('.field-error').evaluateAll((els) =>
        els.map((el) => ({
          text: el.textContent?.trim(),
          display: getComputedStyle(el).display,
        })),
      );
      expect(errors).toHaveLength(6);
      for (const error of errors) {
        expect(error.text).toBe('');
        expect(error.display).toBe('none');
      }
      await expect(page.locator('[aria-invalid]')).toHaveCount(0);
      await expect(submit).toBeEnabled();
    });
  });
});
