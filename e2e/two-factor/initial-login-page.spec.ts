// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Credential step', () => {
  test('Initial login page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor in a fresh context.', async () => {
      await page.goto('/two_factor');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 2 "Two-Factor Login" is visible.
      await expect(page.getByRole('heading', { level: 2, name: 'Two-Factor Login' })).toBeVisible();

      // expect: The subheader shows the demo credentials `tomsmith` and `SuperSecretPassword!`.
      const subheader = page.locator('h4, .subheader').first();
      await expect(subheader).toContainText('tomsmith');
      await expect(subheader).toContainText('SuperSecretPassword!');
    });

    await test.step('Inspect the login form.', async () => {
      const form = page.locator('#two-factor-login');

      // expect: Form `#two-factor-login` has action "/two_factor/authenticate" and method "post".
      await expect(form).toHaveAttribute('action', '/two_factor/authenticate');
      await expect(form).toHaveAttribute('method', /^post$/i);

      // expect: Label "Username" is associated with `#username`, which is visible, enabled, type "text", empty, and has autocomplete "username".
      const username = page.locator('#username');
      await expect(page.locator('label[for="username"]')).toHaveText('Username');
      await expect(username).toBeVisible();
      await expect(username).toBeEnabled();
      await expect(username).toHaveAttribute('type', 'text');
      await expect(username).toHaveValue('');
      await expect(username).toHaveAttribute('autocomplete', 'username');

      // expect: Label "Password" is associated with `#password`, which is visible, enabled, type "password", empty, and has autocomplete "current-password".
      const password = page.locator('#password');
      await expect(page.locator('label[for="password"]')).toHaveText('Password');
      await expect(password).toBeVisible();
      await expect(password).toBeEnabled();
      await expect(password).toHaveAttribute('type', 'password');
      await expect(password).toHaveValue('');
      await expect(password).toHaveAttribute('autocomplete', 'current-password');

      // expect: The "Next" submit button is visible.
      await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
    });

    await test.step('Inspect page messages and content.', async () => {
      // expect: `#flash` is not present.
      await expect(page.locator('#flash')).toHaveCount(0);

      // expect: No `#otp-code` element exists on this page.
      await expect(page.locator('#otp-code')).toHaveCount(0);
    });
  });
});
