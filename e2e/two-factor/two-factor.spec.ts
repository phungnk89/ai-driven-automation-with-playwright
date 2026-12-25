// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { Page } from '@playwright/test';

// From code-input-validation.spec.ts
test.describe('code-input-validation', () => {
  test.describe('One-time code step', () => {
    test('@regression Code input is masked, capped at six characters, and rejects malformed input', async ({
      page,
    }) => {
      let otp: import('@playwright/test').Locator;
      let displayed: string;
      let code: import('@playwright/test').Locator;

      await test.step('Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and record the displayed `#otp-code` value.', async () => {
        await page.goto('/two_factor');
        await page.locator('#username').fill('tomsmith');
        await page.locator('#password').fill('SuperSecretPassword!');
        await page.getByRole('button', { name: 'Next' }).click();

        // expect: URL is /two_factor/code and the code is 6 digits.
        await expect(page).toHaveURL('/two_factor/code');
        otp = page.locator('#otp-code');
        await expect(otp).toHaveText(/^\d{6}$/);
        displayed = (await otp.textContent())!.trim();
      });

      await test.step('Verify the `#code` input attributes and masking.', async () => {
        code = page.locator('#code');

        // expect: `#code` has type "password" (characters are masked), inputmode "numeric", maxlength "6" and autocomplete "one-time-code".
        await expect(code).toHaveAttribute('type', 'password');
        await expect(code).toHaveAttribute('inputmode', 'numeric');
        await expect(code).toHaveAttribute('maxlength', '6');
        await expect(code).toHaveAttribute('autocomplete', 'one-time-code');

        // expect: Filling `#code` with "1234567" results in input value "123456" (seventh character is truncated by maxlength).
        await code.fill('1234567');
        await expect(code).toHaveValue('123456');
      });

      await test.step('Submit an empty code (fill `#code` with "" and click "Verify").', async () => {
        await code.fill('');
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL remains /two_factor/code and `#flash.flash.error` shows "Your code is invalid!".
        await expect(page).toHaveURL('/two_factor/code');
        await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

        // expect: `#code` is empty after the re-render.
        await expect(page.locator('#code')).toHaveValue('');
      });

      await test.step('Submit "123" (too short) and then "abcdef" (non-numeric).', async () => {
        for (const value of ['123', 'abcdef']) {
          await page.locator('#code').fill(value);
          await page.getByRole('button', { name: 'Verify' }).click();

          // expect: Each submission stays on /two_factor/code with `#flash.flash.error` "Your code is invalid!".
          await expect(page).toHaveURL('/two_factor/code');
          await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

          // expect: `#otp-code` still shows the same code after each rejection.
          await expect(otp).toHaveText(displayed);
        }
      });

      await test.step('Fill `#code` with " 123456 " (leading/trailing spaces).', async () => {
        await page.locator('#code').fill(' 123456 ');

        // expect: Because of maxlength, the input value is truncated to " 12345".
        await expect(page.locator('#code')).toHaveValue(' 12345');

        // expect: Submitting it stays on /two_factor/code with "Your code is invalid!".
        await page.getByRole('button', { name: 'Verify' }).click();
        await expect(page).toHaveURL('/two_factor/code');
        await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');
      });
    });
  });
});

// From code-session-persistence.spec.ts
test.describe('code-session-persistence', () => {
  test.describe('One-time code step', () => {
    test('@regression Code persists across reload and a second tab; verifying completes the shared session', async ({
      page,
      context,
    }) => {
      let code: string;
      let second: import('@playwright/test').Page;

      await test.step('Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and capture the code from `#otp-code`.', async () => {
        await page.goto('/two_factor');
        await page.locator('#username').fill('tomsmith');
        await page.locator('#password').fill('SuperSecretPassword!');
        await page.getByRole('button', { name: 'Next' }).click();

        // expect: URL is /two_factor/code with a 6-digit displayed code.
        await expect(page).toHaveURL('/two_factor/code');
        code = (await page.locator('#otp-code').textContent())!.trim();
        expect(code).toMatch(/^\d{6}$/);
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: URL remains /two_factor/code with heading "Enter Your Code".
        await expect(page).toHaveURL('/two_factor/code');
        await expect(
          page.getByRole('heading', { level: 2, name: 'Enter Your Code' }),
        ).toBeVisible();

        // expect: `#otp-code` shows the exact same code as before the reload.
        await expect(page.locator('#otp-code')).toHaveText(code);
      });

      await test.step('Open a second page/tab in the same browser context and navigate it to https://the-internet.herokuapp.com/two_factor/c...', async () => {
        second = await context.newPage();
        await second.goto('/two_factor/code');

        // expect: The second tab shows the code page (not the login form).
        await expect(second.locator('#two-factor-code')).toBeVisible();
        await expect(second.locator('#two-factor-login')).toHaveCount(0);

        // expect: Its `#otp-code` shows the same code as the first tab.
        await expect(second.locator('#otp-code')).toHaveText(code);
      });

      await test.step('In the second tab, fill `#code` with the displayed code and click "Verify".', async () => {
        await second.locator('#code').fill(code);
        await second.getByRole('button', { name: 'Verify' }).click();

        // expect: The second tab reaches https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
        await expect(second).toHaveURL('/two_factor/secure');
        await expect(second.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();
      });

      await test.step('Reload the first tab.', async () => {
        await page.reload();

        // expect: The first tab is redirected to https://the-internet.herokuapp.com/two_factor and shows the login form `#two-factor-login` (no `#otp-code`, no flash).
        await expect(page).toHaveURL('/two_factor');
        await expect(page.locator('#two-factor-login')).toBeVisible();
        await expect(page.locator('#otp-code')).toHaveCount(0);
        await expect(page.locator('#flash')).toHaveCount(0);
      });
    });
  });
});

// From direct-access-protected.spec.ts
test.describe('direct-access-protected', () => {
  test.describe('Session and route protection', () => {
    test('@regression Direct access to protected routes without a session', async ({ page }) => {
      await test.step('In a fresh browser context (no session), navigate to https://the-internet.herokuapp.com/two_factor/secure.', async () => {
        await page.goto('/two_factor/secure');

        // expect: The browser lands on https://the-internet.herokuapp.com/two_factor.
        await expect(page).toHaveURL('/two_factor');

        // expect: `#flash.flash.error` is visible with text "You must log in to view the secure area!".
        await expect(page.locator('#flash.flash.error')).toContainText(
          'You must log in to view the secure area!',
        );

        // expect: The login form `#two-factor-login` is visible.
        await expect(page.locator('#two-factor-login')).toBeVisible();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor/code.', async () => {
        await page.goto('/two_factor/code');

        // expect: The browser lands on https://the-internet.herokuapp.com/two_factor with the login form `#two-factor-login` visible and no `#otp-code`.
        await expect(page).toHaveURL('/two_factor');
        await expect(page.locator('#two-factor-login')).toBeVisible();
        await expect(page.locator('#otp-code')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor/verify (GET).', async () => {
        const verifyResponse = await page.goto('/two_factor/verify');

        // expect: Response status is 404 and the page body shows "Not Found".
        expect(verifyResponse?.status()).toBe(404);
        await expect(page.locator('body')).toContainText('Not Found');

        // expect: No code form or login form is shown.
        await expect(page.locator('#two-factor-code')).toHaveCount(0);
        await expect(page.locator('#two-factor-login')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor/authenticate (GET).', async () => {
        const authResponse = await page.goto('/two_factor/authenticate');

        // expect: Response status is 404 and the page body shows "Not Found".
        expect(authResponse?.status()).toBe(404);
        await expect(page.locator('body')).toContainText('Not Found');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor/logout without being logged in.', async () => {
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
  });
});

// From initial-login-page.spec.ts
test.describe('initial-login-page', () => {
  test.describe('Credential step', () => {
    test('@regression Initial login page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor in a fresh context.', async () => {
        await page.goto('/two_factor');

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 2 "Two-Factor Login" is visible.
        await expect(
          page.getByRole('heading', { level: 2, name: 'Two-Factor Login' }),
        ).toBeVisible();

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
});

// From invalid-credentials.spec.ts
test.describe('invalid-credentials', () => {
  test.describe('Credential step', () => {
    test('@regression Invalid credentials are rejected on the login page', async ({ page }) => {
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
});

// From reauth-new-code.spec.ts
test.describe('reauth-new-code', () => {
  async function loginToCodeStep(page: Page) {
    await page.goto('/two_factor');
    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page).toHaveURL('/two_factor/code');
  }

  test.describe('Session and route protection', () => {
    test('@regression Re-authenticating issues a new code and invalidates the previous one', async ({
      page,
    }) => {
      let firstCode: string;
      let newCode: string;

      await test.step('Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!"; record the first displayed code from `#o...', async () => {
        await loginToCodeStep(page);

        // expect: URL is /two_factor/code with a 6-digit code.
        await expect(page).toHaveURL('/two_factor/code');
        firstCode = (await page.locator('#otp-code').textContent())!.trim();
        expect(firstCode).toMatch(/^\d{6}$/);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!" again (repea...', async () => {
        newCode = firstCode;
        for (let attempt = 0; attempt < 2 && newCode === firstCode; attempt++) {
          await loginToCodeStep(page);

          // expect: URL is /two_factor/code.
          await expect(page).toHaveURL('/two_factor/code');

          // expect: The new `#otp-code` is a 6-digit code different from the first code.
          newCode = (await page.locator('#otp-code').textContent())!.trim();
        }
        expect(newCode).toMatch(/^\d{6}$/);
        expect(newCode).not.toBe(firstCode);
        await expect(page.locator('#otp-code')).toHaveText(newCode);
      });

      await test.step('Fill `#code` with the first (old) code and click "Verify".', async () => {
        await page.locator('#code').fill(firstCode);
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL remains /two_factor/code.
        await expect(page).toHaveURL('/two_factor/code');

        // expect: `#flash.flash.error` shows "Your code is invalid!".
        await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

        // expect: `#otp-code` still displays the new code.
        await expect(page.locator('#otp-code')).toHaveText(newCode);
      });

      await test.step('Fill `#code` with the new displayed code and click "Verify".', async () => {
        await page.locator('#code').fill(newCode);
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
        await expect(page).toHaveURL('/two_factor/secure');
        await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

        // expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".
        await expect(page.locator('#flash.flash.success')).toContainText(
          'You logged in with two-factor authentication!',
        );
      });
    });
  });
});

// From reload-and-logout.spec.ts
test.describe('reload-and-logout', () => {
  test.describe('Session and route protection', () => {
    test('@regression Secure area survives reload and logout ends the session', async ({
      page,
    }) => {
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
});

// From valid-code-secure-area.spec.ts
test.describe('valid-code-secure-area', () => {
  async function loginToCodeStep(page: Page) {
    await page.goto('/two_factor');
    await page.locator('#username').fill('tomsmith');
    await page.locator('#password').fill('SuperSecretPassword!');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page).toHaveURL('/two_factor/code');
  }

  test.describe('One-time code step', () => {
    test('@regression Valid code completes login to the Secure Area', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!".', async () => {
        await loginToCodeStep(page);

        // expect: URL is https://the-internet.herokuapp.com/two_factor/code with heading "Enter Your Code".
        await expect(page).toHaveURL('/two_factor/code');
        await expect(
          page.getByRole('heading', { level: 2, name: 'Enter Your Code' }),
        ).toBeVisible();
      });

      await test.step('Read the displayed code from `#otp-code` and fill `#code` with that exact value, then click "Verify".', async () => {
        const code = (await page.locator('#otp-code').textContent())!.trim();
        await page.locator('#code').fill(code);
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure.
        await expect(page).toHaveURL('/two_factor/secure');

        // expect: Heading level 2 "Secure Area" is visible.
        await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

        // expect: Subheader text reads "Welcome! You logged in with a password and a one-time code.".
        await expect(page.locator('h4, .subheader').first()).toContainText(
          'Welcome! You logged in with a password and a one-time code.',
        );

        // expect: `#flash.flash.success` is visible with text "You logged in with two-factor authentication!".
        await expect(page.locator('#flash.flash.success')).toContainText(
          'You logged in with two-factor authentication!',
        );

        // expect: A "Logout" link with href "/two_factor/logout" is visible.
        await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Logout' })).toHaveAttribute(
          'href',
          '/two_factor/logout',
        );

        // expect: The code form `#two-factor-code` is no longer present.
        await expect(page.locator('#two-factor-code')).toHaveCount(0);
      });
    });
  });
});

// From valid-credentials-to-code-step.spec.ts
test.describe('valid-credentials-to-code-step', () => {
  test.describe('Credential step', () => {
    test('@regression Valid credentials advance to the one-time code page', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/two_factor.', async () => {
        await page.goto('/two_factor');

        // expect: The login form `#two-factor-login` is visible with empty fields.
        await expect(page.locator('#two-factor-login')).toBeVisible();
        await expect(page.locator('#username')).toHaveValue('');
        await expect(page.locator('#password')).toHaveValue('');
      });

      await test.step('Fill `#username` with "tomsmith" and `#password` with "SuperSecretPassword!", then click "Next".', async () => {
        await page.locator('#username').fill('tomsmith');
        await page.locator('#password').fill('SuperSecretPassword!');
        await page.getByRole('button', { name: 'Next' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/two_factor/code.
        await expect(page).toHaveURL('/two_factor/code');

        // expect: Heading level 2 "Enter Your Code" is visible.
        await expect(
          page.getByRole('heading', { level: 2, name: 'Enter Your Code' }),
        ).toBeVisible();

        // expect: The subheader contains "We sent a 6-digit code to your phone. For this example it is shown here:" and "It expires in 3 minutes.".
        const subheader = page.locator('h4, .subheader').first();
        await expect(subheader).toContainText(
          'We sent a 6-digit code to your phone. For this example it is shown here:',
        );
        await expect(subheader).toContainText('It expires in 3 minutes.');

        // expect: `#otp-code` text matches /^\d{6}$/ (six digits, zero-padded).
        await expect(page.locator('#otp-code')).toHaveText(/^\d{6}$/);
      });

      await test.step('Inspect the code form.', async () => {
        const form = page.locator('#two-factor-code');

        // expect: Form `#two-factor-code` has action "/two_factor/verify" and method "post".
        await expect(form).toHaveAttribute('action', '/two_factor/verify');
        await expect(form).toHaveAttribute('method', /^post$/i);

        // expect: Label "One-time code" is associated with `#code`, which has type "password", inputmode "numeric", maxlength "6", autocomplete "one-time-code" and an empty value.
        const code = page.locator('#code');
        await expect(page.locator('label[for="code"]')).toHaveText('One-time code');
        await expect(code).toHaveAttribute('type', 'password');
        await expect(code).toHaveAttribute('inputmode', 'numeric');
        await expect(code).toHaveAttribute('maxlength', '6');
        await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
        await expect(code).toHaveValue('');

        // expect: The "Verify" submit button is visible.
        await expect(page.getByRole('button', { name: 'Verify' })).toBeVisible();

        // expect: `#flash` is not present.
        await expect(page.locator('#flash')).toHaveCount(0);
      });
    });
  });
});

// From wrong-code-retry.spec.ts
test.describe('wrong-code-retry', () => {
  test.describe('One-time code step', () => {
    test('@regression Wrong code is rejected and the correct code still works', async ({
      page,
    }) => {
      let otp: import('@playwright/test').Locator;
      let correctCode: string;
      let wrongCode: '000000' | '111111';

      await test.step('Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!".', async () => {
        await page.goto('/two_factor');
        await page.locator('#username').fill('tomsmith');
        await page.locator('#password').fill('SuperSecretPassword!');
        await page.getByRole('button', { name: 'Next' }).click();

        // expect: URL is /two_factor/code and `#otp-code` shows a 6-digit code.
        await expect(page).toHaveURL('/two_factor/code');
        otp = page.locator('#otp-code');
        await expect(otp).toHaveText(/^\d{6}$/);
        correctCode = (await otp.textContent())!.trim();
      });

      await test.step('Choose a wrong 6-digit code that differs from the displayed code (e.g. "000000" unless the displayed code is "000000"...', async () => {
        wrongCode = correctCode === '000000' ? '111111' : '000000';
        await page.locator('#code').fill(wrongCode);
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL remains https://the-internet.herokuapp.com/two_factor/code.
        await expect(page).toHaveURL('/two_factor/code');

        // expect: `#flash.flash.error` is visible with text "Your code is invalid!".
        await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

        // expect: `#otp-code` still shows the same displayed code and the `#two-factor-code` form is visible with an empty `#code` field.
        await expect(otp).toHaveText(correctCode);
        await expect(page.locator('#two-factor-code')).toBeVisible();
        await expect(page.locator('#code')).toHaveValue('');
      });

      await test.step('Submit the same wrong code two more times.', async () => {
        for (let i = 0; i < 2; i++) {
          await page.locator('#code').fill(wrongCode);
          await page.getByRole('button', { name: 'Verify' }).click();

          // expect: Each attempt stays on `/two_factor/code` with "Your code is invalid!" and the same displayed code (no lockout observed after three wrong attempts).
          await expect(page).toHaveURL('/two_factor/code');
          await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');
          await expect(otp).toHaveText(correctCode);
        }
      });

      await test.step('Fill `#code` with the currently displayed `#otp-code` value and click "Verify".', async () => {
        const displayedCode = (await otp.textContent())!.trim();
        await page.locator('#code').fill(displayedCode);
        await page.getByRole('button', { name: 'Verify' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
        await expect(page).toHaveURL('/two_factor/secure');
        await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

        // expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".
        await expect(page.locator('#flash.flash.success')).toContainText(
          'You logged in with two-factor authentication!',
        );
      });
    });
  });
});
