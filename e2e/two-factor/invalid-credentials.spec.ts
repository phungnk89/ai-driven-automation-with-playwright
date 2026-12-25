// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Credential step', () => {
  test('Invalid credentials are rejected on the login page', async ({ page }) => {
    await page.goto('/two_factor');

    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor and submit username "tomsmith" with password "wrong".', async () => {
      await page.locator('#username').fill('tomsmith');
      await page.locator('#password').fill('wrong');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL remains https://the-internet.herokuapp.com/two_factor.
      await expect(page).toHaveURL('/two_factor');

      // expect: `#flash.flash.error` is visible with text "Your username or password is invalid!".
      const flash = page.locator('#flash.flash.error');
      await expect(flash).toBeVisible();
      await expect(flash).toContainText('Your username or password is invalid!');

      // expect: `#flash` contains a close link `a.close` with aria-label "Close".
      await expect(page.locator('#flash a.close')).toHaveAttribute('aria-label', 'Close');

      // expect: The login form `#two-factor-login` is still visible and no `#otp-code` is present.
      await expect(page.locator('#two-factor-login')).toBeVisible();
      await expect(page.locator('#otp-code')).toHaveCount(0);
    });

    await test.step('Click the flash close link (`#flash a.close`).', async () => {
      await page.locator('#flash a.close').click();

      // expect: `#flash` is hidden and removed from the DOM (use an expect timeout of ~2000ms; observed gone by 500ms).
      await expect(page.locator('#flash')).toHaveCount(0, { timeout: 2500 });
    });

    await test.step('Submit username "wronguser" with password "SuperSecretPassword!".', async () => {
      await page.locator('#username').fill('wronguser');
      await page.locator('#password').fill('SuperSecretPassword!');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
      await expect(page).toHaveURL('/two_factor');
      await expect(page.locator('#flash.flash.error')).toContainText(
        'Your username or password is invalid!',
      );
    });

    await test.step('Submit username "tomsmith" with password "supersecretpassword!" (wrong case).', async () => {
      await page.locator('#username').fill('tomsmith');
      await page.locator('#password').fill('supersecretpassword!');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
      await expect(page).toHaveURL('/two_factor');
      await expect(page.locator('#flash.flash.error')).toContainText(
        'Your username or password is invalid!',
      );
    });

    await test.step('Submit with both fields empty.', async () => {
      await page.locator('#username').fill('');
      await page.locator('#password').fill('');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
      await expect(page).toHaveURL('/two_factor');
      await expect(page.locator('#flash.flash.error')).toContainText(
        'Your username or password is invalid!',
      );

      // expect: `#otp-code` is never shown and the login form remains available.
      await expect(page.locator('#otp-code')).toHaveCount(0);
      await expect(page.locator('#two-factor-login')).toBeVisible();
    });
  });
});
