// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

test.describe('Secure area and session handling', () => {
  test('Logged-in session persists across reloads and visiting /login', async ({
    loginPage,
    securePage,
    context,
  }) => {
    await test.step("Navigate to /login, log in with 'tomsmith' / 'SuperSecretPassword!' and wait for /secure.", async () => {
      await loginPage.goto();
      await loginPage.login(validUser);
      await expect(loginPage.page).toHaveURL(/\/secure$/);

      // expect: URL ends with /secure and span#username shows 'tomsmith'.
      await expect(loginPage.page).toHaveURL(/\/secure$/);
      await expect(securePage.usernameLabel).toHaveText('tomsmith');

      // expect: The browser context has a 'rack.session' cookie with path '/' and httpOnly true.
      const cookies = await context.cookies();
      const session = cookies.find((cookie) => cookie.name === 'rack.session');
      expect(session, 'rack.session cookie').toBeDefined();
      expect(session?.path).toBe('/');
      expect(session?.httpOnly).toBe(true);
    });

    await test.step('Reload the /secure page.', async () => {
      await loginPage.page.reload();

      // expect: URL remains /secure.
      await expect(loginPage.page).toHaveURL('/secure');

      // expect: Heading 'Secure Area' and span#username 'tomsmith' remain visible.
      await expect(securePage.heading).toBeVisible();
      await expect(securePage.usernameLabel).toHaveText('tomsmith');

      // expect: #flash is absent.
      await expect(securePage.flash).toHaveCount(0);
    });

    await test.step('Navigate to /login while still logged in.', async () => {
      await loginPage.goto();

      // expect: URL is /login and heading 'Login Page' is visible with the login form.
      await expect(loginPage.page).toHaveURL('/login');
      await expect(
        loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
      ).toBeVisible();
      await expect(loginPage.form).toBeVisible();

      // expect: #flash is absent.
      await expect(loginPage.flash).toHaveCount(0);
    });

    await test.step('Navigate to /secure again.', async () => {
      await securePage.goto();

      // expect: URL remains /secure and span#username still shows 'tomsmith' (the session was not ended by visiting /login).
      await expect(loginPage.page).toHaveURL('/secure');
      await expect(securePage.usernameLabel).toHaveText('tomsmith');
    });
  });
});
