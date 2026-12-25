// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Session and route protection', () => {
  test('Secure area survives reload and logout ends the session', async ({ page }) => {
    await test.step('Log in via /two_factor with "tomsmith" / "SuperSecretPassword!", submit the displayed `#otp-code` in `#code` and clic...', async () => {
      await page.goto('/two_factor');
      await page.locator('#username').fill('tomsmith');
      await page.locator('#password').fill('SuperSecretPassword!');
      await page.getByRole('button', { name: 'Next' }).click();
      await expect(page).toHaveURL('/two_factor/code');
      const code = (await page.locator('#otp-code').textContent())!.trim();
      await page.locator('#code').fill(code);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: URL is https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
      await expect(page).toHaveURL('/two_factor/secure');
      await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

      // expect: `#flash.flash.success` shows "You logged in with two-factor authentication!".
      await expect(page.locator('#flash.flash.success')).toContainText(
        'You logged in with two-factor authentication!',
      );
    });

    await test.step('Reload the Secure Area page.', async () => {
      await page.reload();

      // expect: URL remains https://the-internet.herokuapp.com/two_factor/secure.
      await expect(page).toHaveURL('/two_factor/secure');

      // expect: Heading "Secure Area" and subheader "Welcome! You logged in with a password and a one-time code." are visible.
      await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();
      await expect(page.locator('h4, .subheader').first()).toContainText(
        'Welcome! You logged in with a password and a one-time code.',
      );

      // expect: No `#flash` is present after reload.
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Click the "Logout" link.', async () => {
      await page.getByRole('link', { name: 'Logout' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/two_factor.
      await expect(page).toHaveURL('/two_factor');

      // expect: The login form `#two-factor-login` is visible.
      await expect(page.locator('#two-factor-login')).toBeVisible();

      // expect: `#flash.flash.success` is visible with text "You logged out of the secure area!".
      await expect(page.locator('#flash.flash.success')).toContainText(
        'You logged out of the secure area!',
      );
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor/secure again.', async () => {
      await page.goto('/two_factor/secure');

      // expect: The browser is redirected to /two_factor.
      await expect(page).toHaveURL('/two_factor');

      // expect: `#flash.flash.error` shows "You must log in to view the secure area!".
      await expect(page.locator('#flash.flash.error')).toContainText(
        'You must log in to view the secure area!',
      );
    });

    await test.step('Click the flash close link (`#flash a.close`).', async () => {
      await page.locator('#flash a.close').click();

      // expect: `#flash` is removed from the DOM within ~2000ms.
      await expect(page.locator('#flash')).toHaveCount(0, { timeout: 2500 });
    });
  });
});
