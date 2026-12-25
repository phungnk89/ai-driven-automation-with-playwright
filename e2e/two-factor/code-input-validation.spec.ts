// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('One-time code step', () => {
  test('Code input is masked, capped at six characters, and rejects malformed input', async ({
    page,
  }) => {
    // 1. Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and record the displayed `#otp-code` value.
    await page.goto('/two_factor');
    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.getByRole('button', { name: 'Next' }).click();

    // expect: URL is /two_factor/code and the code is 6 digits.
    await expect(page).toHaveURL('/two_factor/code');
    const otp = page.locator('#otp-code');
    await expect(otp).toHaveText(/^\d{6}$/);
    const displayed = (await otp.textContent())!.trim();

    // 2. Verify the `#code` input attributes and masking.
    const code = page.locator('#code');

    // expect: `#code` has type "password" (characters are masked), inputmode "numeric", maxlength "6" and autocomplete "one-time-code".
    await expect(code).toHaveAttribute('type', 'password');
    await expect(code).toHaveAttribute('inputmode', 'numeric');
    await expect(code).toHaveAttribute('maxlength', '6');
    await expect(code).toHaveAttribute('autocomplete', 'one-time-code');

    // expect: Filling `#code` with "1234567" results in input value "123456" (seventh character is truncated by maxlength).
    await code.fill('1234567');
    await expect(code).toHaveValue('123456');

    // 3. Submit an empty code (fill `#code` with "" and click "Verify").
    await code.fill('');
    await page.getByRole('button', { name: 'Verify' }).click();

    // expect: URL remains /two_factor/code and `#flash.flash.error` shows "Your code is invalid!".
    await expect(page).toHaveURL('/two_factor/code');
    await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

    // expect: `#code` is empty after the re-render.
    await expect(page.locator('#code')).toHaveValue('');

    // 4. Submit "123" (too short) and then "abcdef" (non-numeric).
    for (const value of ['123', 'abcdef']) {
      await page.locator('#code').fill(value);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: Each submission stays on /two_factor/code with `#flash.flash.error` "Your code is invalid!".
      await expect(page).toHaveURL('/two_factor/code');
      await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

      // expect: `#otp-code` still shows the same code after each rejection.
      await expect(otp).toHaveText(displayed);
    }

    // 5. Fill `#code` with " 123456 " (leading/trailing spaces).
    await page.locator('#code').fill(' 123456 ');

    // expect: Because of maxlength, the input value is truncated to " 12345".
    await expect(page.locator('#code')).toHaveValue(' 12345');

    // expect: Submitting it stays on /two_factor/code with "Your code is invalid!".
    await page.getByRole('button', { name: 'Verify' }).click();
    await expect(page).toHaveURL('/two_factor/code');
    await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');
  });
});
