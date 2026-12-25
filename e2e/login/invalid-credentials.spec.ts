// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

interface InvalidCase {
  name: string;
  username: string;
  password: string;
  expectedFlash: string;
}

const invalidCases: InvalidCase[] = [
  {
    name: 'wrong username',
    username: 'wronguser',
    password: validUser.password,
    expectedFlash: 'Your username is invalid!',
  },
  {
    name: 'empty username and password',
    username: '',
    password: '',
    expectedFlash: 'Your username is invalid!',
  },
  {
    name: 'empty password',
    username: validUser.username,
    password: '',
    expectedFlash: 'Your password is invalid!',
  },
  {
    name: 'wrong password',
    username: validUser.username,
    password: 'wrongpass',
    expectedFlash: 'Your password is invalid!',
  },
  {
    name: 'uppercase username',
    username: 'TOMSMITH',
    password: validUser.password,
    expectedFlash: 'Your username is invalid!',
  },
  {
    name: 'whitespace-padded username',
    username: ' tomsmith ',
    password: validUser.password,
    expectedFlash: 'Your username is invalid!',
  },
  {
    name: 'lowercase password',
    username: validUser.username,
    password: 'supersecretpassword!',
    expectedFlash: 'Your password is invalid!',
  },
];

test.describe('Login form behavior', () => {
  for (const c of invalidCases) {
    test(`Invalid login (${c.name}) returns an error and stays on /login`, async ({
      loginPage,
    }) => {
      await loginPage.goto();
      await loginPage.login({ username: c.username, password: c.password });

      await expect(loginPage.page).toHaveURL('/login');
      await expect(loginPage.flash).toBeVisible();
      await expect(loginPage.flash).toHaveClass(/flash error/);
      await expect(loginPage.flash).toContainText(c.expectedFlash);

      // The form is still displayed and both fields are cleared.
      await expect(loginPage.form).toBeVisible();
      await expect(loginPage.usernameInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');

      // No Secure Area / Logout state leaked through.
      await expect(loginPage.page.getByRole('heading', { name: /Secure Area/ })).toHaveCount(0);
      await expect(loginPage.page.getByRole('link', { name: 'Logout' })).toHaveCount(0);
    });
  }

  test('@smoke Invalid password error flash is single-use after reload', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login({ username: validUser.username, password: 'wrongpass' });
    await expect(loginPage.flash).toContainText('Your password is invalid!');

    await loginPage.page.reload();

    await expect(loginPage.flash).toHaveCount(0);
    await expect(
      loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
    ).toBeVisible();
    await expect(loginPage.form).toBeVisible();
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.passwordInput).toHaveValue('');
  });
});
