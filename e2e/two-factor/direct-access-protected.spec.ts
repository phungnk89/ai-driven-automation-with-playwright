// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Session and route protection', () => {
  test('Direct access to protected routes without a session', async ({ page }) => {
    // 1. In a fresh browser context (no session), navigate to https://the-internet.herokuapp.com/two_factor/secure.
    await page.goto('/two_factor/secure');

    // expect: The browser lands on https://the-internet.herokuapp.com/two_factor.
    await expect(page).toHaveURL('/two_factor');

    // expect: `#flash.flash.error` is visible with text "You must log in to view the secure area!".
    await expect(page.locator('#flash.flash.error')).toContainText(
      'You must log in to view the secure area!',
    );

    // expect: The login form `#two-factor-login` is visible.
    await expect(page.locator('#two-factor-login')).toBeVisible();

    // 2. Navigate to https://the-internet.herokuapp.com/two_factor/code.
    await page.goto('/two_factor/code');

    // expect: The browser lands on https://the-internet.herokuapp.com/two_factor with the login form `#two-factor-login` visible and no `#otp-code`.
    await expect(page).toHaveURL('/two_factor');
    await expect(page.locator('#two-factor-login')).toBeVisible();
    await expect(page.locator('#otp-code')).toHaveCount(0);

    // 3. Navigate to https://the-internet.herokuapp.com/two_factor/verify (GET).
    const verifyResponse = await page.goto('/two_factor/verify');

    // expect: Response status is 404 and the page body shows "Not Found".
    expect(verifyResponse?.status()).toBe(404);
    await expect(page.locator('body')).toContainText('Not Found');

    // expect: No code form or login form is shown.
    await expect(page.locator('#two-factor-code')).toHaveCount(0);
    await expect(page.locator('#two-factor-login')).toHaveCount(0);

    // 4. Navigate to https://the-internet.herokuapp.com/two_factor/authenticate (GET).
    const authResponse = await page.goto('/two_factor/authenticate');

    // expect: Response status is 404 and the page body shows "Not Found".
    expect(authResponse?.status()).toBe(404);
    await expect(page.locator('body')).toContainText('Not Found');

    // 5. Navigate to https://the-internet.herokuapp.com/two_factor/logout without being logged in.
    await page.goto('/two_factor/logout');

    // expect: The browser lands on https://the-internet.herokuapp.com/two_factor with the login form.
    await expect(page).toHaveURL('/two_factor');
    await expect(page.locator('#two-factor-login')).toBeVisible();

    // expect: `#flash.flash.success` is visible with text "You logged out of the secure area!".
    await expect(page.locator('#flash.flash.success')).toContainText(
      'You logged out of the secure area!',
    );
  });
});
