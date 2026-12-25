// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Forgot Password form', () => {
  test('Valid email redirects to the confirmation page', async ({ page }) => {
    // 1. Navigate to /forgot_password.
    await page.goto('/forgot_password');

    // expect: #email is empty and the 'Retrieve password' button is visible.
    const email = page.locator('#email');
    const submit = page.getByRole('button', { name: 'Retrieve password' });
    await expect(email).toHaveValue('');
    await expect(submit).toBeVisible();

    // 2. Fill #email with 'test@example.com'.
    await email.fill('test@example.com');

    // expect: #email value is 'test@example.com'.
    await expect(email).toHaveValue('test@example.com');

    // 3. Click the 'Retrieve password' button (#form_submit).
    await page.locator('#form_submit').click();

    // expect: URL becomes https://the-internet.herokuapp.com/email_sent.
    await expect(page).toHaveURL('/email_sent');

    // expect: Page title is 'The Internet'.
    await expect(page).toHaveTitle('The Internet');

    // expect: #content shows exactly "Your e-mail's been sent!".
    await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");

    // expect: The entered address 'test@example.com' is not shown anywhere on the confirmation page.
    expect(await page.locator('body').innerText()).not.toContain('test@example.com');

    // expect: #flash-messages contains no flash message and no form inputs remain on the page.
    await expect(page.locator('#flash-messages')).toHaveText('');
    await expect(page.locator('#flash')).toHaveCount(0);
    await expect(page.locator('input, textarea, select, form')).toHaveCount(0);
  });
});
