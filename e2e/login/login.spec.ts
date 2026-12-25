// spec: specs/login.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { validUser } from '../../data/users';

// From back-after-logout.spec.ts
test.describe('back-after-logout', () => {
  test.describe('Secure area and session handling', () => {
    test('@regression Browser Back after logout does not restore the Secure Area', async ({
      loginPage,
      securePage,
      context,
    }) => {
      await test.step("Log in from /login with 'tomsmith' / 'SuperSecretPassword!' and confirm the Secure Area is shown.", async () => {
        await loginPage.goto();
        await loginPage.login(validUser);

        // expect: URL ends with /secure and span#username shows 'tomsmith'.
        await expect(loginPage.page).toHaveURL(/\/secure$/);
        await expect(securePage.usernameLabel).toHaveText('tomsmith');
      });

      await test.step("Click the 'Logout' link and wait for the login page.", async () => {
        await securePage.logout();

        // expect: URL ends with /login and #flash contains 'You logged out of the secure area!'.
        await expect(loginPage.page).toHaveURL(/\/login$/);
        await expect(loginPage.flash).toContainText('You logged out of the secure area!');
      });

      await test.step('Use the browser Back button (page.goBack()).', async () => {
        // Prevent Chromium from serving the previous /secure document from its HTTP cache so the request reaches the server.
        const cdp = await context.newCDPSession(loginPage.page);
        await cdp.send('Network.enable');
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
        await loginPage.page.goBack();

        // expect: URL is /login (not /secure).
        await expect(loginPage.page).toHaveURL('/login');

        // expect: Heading 'Login Page' is visible, no Logout link is present and no 'Secure Area' heading is shown.
        await expect(
          loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
        ).toBeVisible();
        await expect(securePage.logoutLink).toHaveCount(0);
        await expect(securePage.heading).toHaveCount(0);

        // expect: #flash contains 'You must login to view the secure area!' (the protected page redirects back to /login).
        await expect(loginPage.flash).toContainText('You must login to view the secure area!');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Login form behavior', () => {
    test('@smoke @regression Initial login page state', async ({ loginPage }) => {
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
});

// From invalid-credentials.spec.ts
test.describe('invalid-credentials', () => {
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
      test(`@regression Invalid login (${c.name}) returns an error and stays on /login`, async ({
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

    test('@smoke @regression Invalid password error flash is single-use after reload', async ({
      loginPage,
    }) => {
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
});

// From keyboard-submit-flash.spec.ts
test.describe('keyboard-submit-flash', () => {
  test.describe('Login form behavior', () => {
    test('@regression Enter key submits the form and flash messages are single-use', async ({
      loginPage,
      securePage,
    }) => {
      await loginPage.goto();
      await loginPage.fillCredentials(validUser);

      // expect: #password is of type 'password' and has value 'SuperSecretPassword!'.
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginPage.passwordInput).toHaveValue(validUser.password);

      await test.step('Focus #password and press Enter.', async () => {
        await loginPage.submitWithKeyboard();

        // expect: URL becomes /secure.
        await expect(loginPage.page).toHaveURL('/secure');

        // expect: #flash contains 'You logged into a secure area!' and has class 'flash success'.
        await expect(securePage.flash).toContainText('You logged into a secure area!');
        await expect(securePage.flash).toHaveClass(/flash success/);
      });

      await test.step('Reload the /secure page.', async () => {
        await loginPage.page.reload();

        // expect: URL remains /secure.
        await expect(loginPage.page).toHaveURL('/secure');

        // expect: span#username still has text 'tomsmith' and heading 'Secure Area' is visible.
        await expect(securePage.usernameLabel).toHaveText('tomsmith');
        await expect(securePage.heading).toBeVisible();

        // expect: #flash is no longer present.
        await expect(securePage.flash).toHaveCount(0);
      });
    });
  });
});

// From logout.spec.ts
test.describe('logout', () => {
  test.describe('Secure area and session handling', () => {
    test('@smoke @regression Logout ends the session and shows a success message', async ({
      loginPage,
      securePage,
    }) => {
      await test.step('Log in on /login', async () => {
        await loginPage.goto();
        await loginPage.login(validUser);
        await expect(loginPage.page).toHaveURL(/\/secure$/);
        await expect(securePage.logoutLink).toBeVisible();
      });

      await test.step('Click the Logout link', async () => {
        await securePage.logout();
        await expect(loginPage.page).toHaveURL('/login');
        await expect(loginPage.flash).toHaveClass(/flash success/);
        await expect(loginPage.flash).toContainText('You logged out of the secure area!');
        await expect(
          loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
        ).toBeVisible();
        await expect(loginPage.usernameInput).toHaveValue('');
        await expect(loginPage.passwordInput).toHaveValue('');
      });

      await test.step('Visit /secure while logged out', async () => {
        await securePage.goto();
        await expect(loginPage.page).toHaveURL('/login');
        await expect(loginPage.flash).toHaveClass(/flash error/);
        await expect(loginPage.flash).toContainText('You must login to view the secure area!');
      });

      await test.step('Visit /logout while logged out', async () => {
        await loginPage.page.goto('/logout');
        await expect(loginPage.page).toHaveURL('/login');
        await expect(loginPage.flash).toHaveClass(/flash success/);
        await expect(loginPage.flash).toContainText('You logged out of the secure area!');
      });
    });
  });
});

// From secure-while-logged-out.spec.ts
test.describe('secure-while-logged-out', () => {
  test.describe('Secure area and session handling', () => {
    test('@regression Direct navigation to /secure while logged out redirects with an error', async ({
      loginPage,
      securePage,
    }) => {
      await test.step('Without logging in, navigate to /secure.', async () => {
        await securePage.goto();

        // expect: URL becomes /login.
        await expect(loginPage.page).toHaveURL('/login');

        // expect: The Login Page heading and form are visible.
        await expect(
          loginPage.page.getByRole('heading', { name: 'Login Page', level: 2 }),
        ).toBeVisible();
        await expect(loginPage.form).toBeVisible();
      });

      await test.step('Inspect the flash message on the redirected login page.', async () => {
        // expect: #flash has class 'flash error' and contains 'You must login to view the secure area!'.
        await expect(loginPage.flash).toBeVisible();
        await expect(loginPage.flash).toHaveClass(/flash error/);
        await expect(loginPage.flash).toContainText('You must login to view the secure area!');

        // expect: No 'Secure Area' heading, no span#username and no Logout link are present.
        await expect(securePage.heading).toHaveCount(0);
        await expect(securePage.usernameLabel).toHaveCount(0);
        await expect(securePage.logoutLink).toHaveCount(0);
      });
    });
  });
});

// From session-persistence.spec.ts
test.describe('session-persistence', () => {
  test.describe('Secure area and session handling', () => {
    test('@regression Logged-in session persists across reloads and visiting /login', async ({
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
});

// From valid-login.spec.ts
test.describe('valid-login', () => {
  test.describe('Login form behavior', () => {
    test('@smoke @regression Successful login redirects to the Secure Area', async ({
      loginPage,
      securePage,
    }) => {
      await loginPage.goto();

      // expect: #username and #password are empty.
      await expect(loginPage.usernameInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');

      await loginPage.login(validUser);

      // expect: URL becomes /secure.
      await expect(loginPage.page).toHaveURL('/secure');

      // expect: #flash is visible, has class 'flash success' and contains 'You logged into a secure area!'.
      await expect(securePage.flash).toBeVisible();
      await expect(securePage.flash).toHaveClass(/flash success/);
      await expect(securePage.flash).toContainText('You logged into a secure area!');

      // expect: Heading level 2 contains 'Secure Area' and the subheader reads 'Welcome to the Secure Area. When you are done click logout below.'.
      await expect(securePage.heading).toContainText('Secure Area');
      await expect(loginPage.page.getByRole('heading', { level: 4 })).toHaveText(
        'Welcome to the Secure Area. When you are done click logout below.',
      );

      // expect: A paragraph 'Logged in as tomsmith' is visible and span#username has text 'tomsmith'.
      await expect(
        loginPage.page.locator('p').filter({ hasText: 'Logged in as tomsmith' }),
      ).toBeVisible();
      await expect(securePage.usernameLabel).toHaveText('tomsmith');

      // expect: A link 'Logout' with href '/logout' and class 'button secondary radius' is visible.
      await expect(securePage.logoutLink).toBeVisible();
      await expect(securePage.logoutLink).toHaveAttribute('href', '/logout');
      await expect(securePage.logoutLink).toHaveAttribute('class', 'button secondary radius');
    });
  });
});
