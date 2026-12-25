// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('One-time code step', () => {
  test('Wrong code is rejected and the correct code still works', async ({ page }) => {
    // 1. Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!".
    await page.goto('/two_factor');
    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.getByRole('button', { name: 'Next' }).click();

    // expect: URL is /two_factor/code and `#otp-code` shows a 6-digit code.
    await expect(page).toHaveURL('/two_factor/code');
    const otp = page.locator('#otp-code');
    await expect(otp).toHaveText(/^\d{6}$/);
    const correctCode = (await otp.textContent())!.trim();

    // 2. Choose a wrong 6-digit code that differs from the displayed code (e.g. "000000" unless the displayed code is "000000", in which case use "111111"), fill `#code` with it and click "Verify".
    const wrongCode = correctCode === '000000' ? '111111' : '000000';
    await page.locator('#code').fill(wrongCode);
    await page.getByRole('button', { name: 'Verify' }).click();

    // expect: URL remains https://the-internet.herokuapp.com/two_factor/code.
    await expect(page).toHaveURL('/two_factor/code');

    // expect: `#flash.flash.error` is visible with text "Your code is invalid!".
    await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

    // expect: `#otp-code` still shows the same displayed code and the `#two-factor-code` form is visible with an empty `#code` field.
    await expect(otp).toHaveText(correctCode);
    await expect(page.locator('#two-factor-code')).toBeVisible();
    await expect(page.locator('#code')).toHaveValue('');

    // 3. Submit the same wrong code two more times.
    for (let i = 0; i < 2; i++) {
      await page.locator('#code').fill(wrongCode);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: Each attempt stays on `/two_factor/code` with "Your code is invalid!" and the same displayed code (no lockout observed after three wrong attempts).
      await expect(page).toHaveURL('/two_factor/code');
      await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');
      await expect(otp).toHaveText(correctCode);
    }

    // 4. Fill `#code` with the currently displayed `#otp-code` value and click "Verify".
    const displayedCode = (await otp.textContent())!.trim();
    await page.locator('#code').fill(displayedCode);
    await page.getByRole('button', { name: 'Verify' }).click();

    // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
    await expect(page).toHaveURL('/two_factor/secure');
    await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

    // expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".
    await expect(page.locator('#flash.flash.success')).toContainText(
      'You logged in with two-factor authentication!',
    );
  });
});
