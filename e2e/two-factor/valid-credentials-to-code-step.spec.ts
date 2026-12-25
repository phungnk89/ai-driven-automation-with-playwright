// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Credential step', () => {
  test('Valid credentials advance to the one-time code page', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor.', async () => {
      await page.goto('/two_factor');

      // expect: The login form `#two-factor-login` is visible with empty fields.
      await expect(page.locator('#two-factor-login')).toBeVisible();
      await expect(page.locator('#username')).toHaveValue('');
      await expect(page.locator('#password')).toHaveValue('');
    });

    await test.step('Fill `#username` with "tomsmith" and `#password` with "SuperSecretPassword!", then click "Next".', async () => {
      await page.locator('#username').fill('tomsmith');
      await page.locator('#password').fill('SuperSecretPassword!');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/two_factor/code.
      await expect(page).toHaveURL('/two_factor/code');

      // expect: Heading level 2 "Enter Your Code" is visible.
      await expect(page.getByRole('heading', { level: 2, name: 'Enter Your Code' })).toBeVisible();

      // expect: The subheader contains "We sent a 6-digit code to your phone. For this example it is shown here:" and "It expires in 3 minutes.".
      const subheader = page.locator('h4, .subheader').first();
      await expect(subheader).toContainText(
        'We sent a 6-digit code to your phone. For this example it is shown here:',
      );
      await expect(subheader).toContainText('It expires in 3 minutes.');

      // expect: `#otp-code` text matches /^\d{6}$/ (six digits, zero-padded).
      await expect(page.locator('#otp-code')).toHaveText(/^\d{6}$/);
    });

    await test.step('Inspect the code form.', async () => {
      const form = page.locator('#two-factor-code');

      // expect: Form `#two-factor-code` has action "/two_factor/verify" and method "post".
      await expect(form).toHaveAttribute('action', '/two_factor/verify');
      await expect(form).toHaveAttribute('method', /^post$/i);

      // expect: Label "One-time code" is associated with `#code`, which has type "password", inputmode "numeric", maxlength "6", autocomplete "one-time-code" and an empty value.
      const code = page.locator('#code');
      await expect(page.locator('label[for="code"]')).toHaveText('One-time code');
      await expect(code).toHaveAttribute('type', 'password');
      await expect(code).toHaveAttribute('inputmode', 'numeric');
      await expect(code).toHaveAttribute('maxlength', '6');
      await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
      await expect(code).toHaveValue('');

      // expect: The "Verify" submit button is visible.
      await expect(page.getByRole('button', { name: 'Verify' })).toBeVisible();

      // expect: `#flash` is not present.
      await expect(page.locator('#flash')).toHaveCount(0);
    });
  });
});
