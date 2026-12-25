// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Pressing Enter in the email field submits the form', async ({ page }) => {
    // 1. Navigate to /forgot_password and fill #email with 'enter@example.com'.
    await page.goto('/forgot_password');
    const email = page.locator('#email');
    await email.fill('enter@example.com');

    // expect: #email value is 'enter@example.com'.
    await expect(email).toHaveValue('enter@example.com');

    // 2. Focus #email and press Enter.
    await email.focus();
    await expect(email).toBeFocused();
    await page.keyboard.press('Enter');

    // expect: URL becomes https://the-internet.herokuapp.com/email_sent.
    await expect(page).toHaveURL('/email_sent');

    // expect: #content shows exactly "Your e-mail's been sent!".
    await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
  });
});
