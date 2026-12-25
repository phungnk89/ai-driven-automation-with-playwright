// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Login form behavior', () => {
  test('@smoke Initial login page state', async ({ loginPage }) => {
    const response = await loginPage.goto();

    // expect: Page title is 'The Internet' and URL ends with /login.
    await expect(loginPage.page).toHaveTitle('The Internet');
    await expect(loginPage.page).toHaveURL(/\/login$/);

    // expect: Heading level 2 'Login Page' is visible.
    await expect(
      loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
    ).toBeVisible();

    // expect: Heading level 4 explains entering 'tomsmith' as username and 'SuperSecretPassword!' as password and mentions error messages for wrong information.
    const subheader = loginPage.page.getByRole('heading', { level: 4 });
    await expect(subheader).toBeVisible();
    await expect(subheader).toContainText('tomsmith');
    await expect(subheader).toContainText('SuperSecretPassword!');
    await expect(subheader).toContainText('wrong');
    await expect(subheader).toContainText('error messages');

    // 2. Inspect the form fields and button.
    // expect: form#login has name 'login', action '/authenticate' and method 'post'.
    await expect(loginPage.form).toHaveAttribute('name', 'login');
    await expect(loginPage.form).toHaveAttribute('action', '/authenticate');
    await expect(loginPage.form).toHaveAttribute('method', 'post');

    // expect: Label 'Username' is associated with #username, which is visible, enabled, type 'text' and empty.
    await expect(loginPage.usernameInput).toHaveAttribute('id', 'username');
    await expect(loginPage.page.locator('label[for="username"]')).toHaveText('Username');
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.usernameInput).toBeEnabled();
    await expect(loginPage.usernameInput).toHaveAttribute('type', 'text');
    await expect(loginPage.usernameInput).toHaveValue('');
    expect(response?.status()).toBe(200);

    // expect: Label 'Password' is associated with #password, which is visible, enabled, type 'password' and empty.
    await expect(loginPage.passwordInput).toHaveAttribute('id', 'password');
    await expect(loginPage.page.locator('label[for="password"]')).toHaveText('Password');
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeEnabled();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveValue('');

    // expect: A visible submit button with accessible name 'Login' exists inside the form.
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.loginButton).toBeEnabled();
    await expect(loginPage.loginButton).toHaveAttribute('type', 'submit');

    // expect: #flash-messages contains no flash message (#flash is absent) and no Logout link is present.
    await expect(loginPage.page.locator('#flash-messages')).toBeVisible();
    await expect(loginPage.flash).toHaveCount(0);
    await expect(loginPage.page.getByRole('link', { name: 'Logout' })).toHaveCount(0);
  });
});
