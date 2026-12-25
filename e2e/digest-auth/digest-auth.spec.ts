// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { httpAuth, httpAuthWrong, httpAuthWrongUsername } from '../../data/users';

// From authenticated-success.spec.ts
test.describe('authenticated-success', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Valid digest credentials open the success page', async ({ page }) => {
      // 1. In a fresh browser context with httpCredentials username 'admin' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 200 and its content-type header is text/html;charset=utf-8.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);
      expect(response!.headers()['content-type']).toBe('text/html;charset=utf-8');

      // expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
      await expect(page).toHaveURL('/digest_auth');
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Digest Auth' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();

      // expect: The paragraph 'Congratulations! You must have the proper credentials.' is visible inside #content.
      await expect(page.locator('#content').getByText(CONGRATULATIONS)).toBeVisible();

      // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
      await expect(page.locator('#page-footer')).toContainText(
        'Powered by Elemental Selenium and Sauce Labs',
      );
    });
  });
});

// From challenge-header.spec.ts
test.describe('challenge-header', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Unauthenticated request receives a Digest authentication challenge', async ({
      request,
    }) => {
      await test.step('Send an unauthenticated GET request to https://the-internet.herokuapp.com/digest_auth using a Playwright API request...', async () => {
        const firstResponse = await request.get('/digest_auth');

        // expect: Response status is 401.
        expect(firstResponse.status()).toBe(401);

        // expect: The www-authenticate response header starts with 'Digest' and includes realm="Protected Area", qop="auth", a non-empty nonce attribute, and an opaque attribute.
        const firstChallenge = firstResponse.headers()['www-authenticate'];
        expect(firstChallenge).toBeDefined();
        expect(firstChallenge).toMatch(/^Digest/);
        expect(firstChallenge).toContain('realm="Protected Area"');
        expect(firstChallenge).toContain('qop="auth"');
        expect(firstChallenge).toMatch(/nonce="[^"]+"/);
        expect(firstChallenge).toMatch(/opaque="[^"]*"/);

        // expect: The content-type response header is text/plain and the response body is empty (0 bytes).
        expect(firstResponse.headers()['content-type']).toContain('text/plain');
        expect(await firstResponse.body()).toHaveLength(0);
      });

      await test.step('Send a second unauthenticated GET request to the same URL and inspect its response.', async () => {
        const secondResponse = await request.get('/digest_auth');

        // expect: Response status is 401.
        expect(secondResponse.status()).toBe(401);

        // expect: The www-authenticate header again contains a Digest challenge for realm="Protected Area" with a non-empty nonce.
        const secondChallenge = secondResponse.headers()['www-authenticate'];
        expect(secondChallenge).toBeDefined();
        expect(secondChallenge).toMatch(/^Digest/);
        expect(secondChallenge).toContain('realm="Protected Area"');
        expect(secondChallenge).toMatch(/nonce="[^"]+"/);
      });
    });
  });
});

// From concurrent-contexts.spec.ts
test.describe('concurrent-contexts', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test('@regression Two authenticated contexts load the page concurrently', async ({
      openPage,
    }) => {
      let firstContext: import('@playwright/test').BrowserContext;
      let firstPage: import('@playwright/test').Page;
      let secondContext: import('@playwright/test').BrowserContext;
      let secondPage: import('@playwright/test').Page;

      await test.step('Create two fresh browser contexts, each with valid httpCredentials (admin/admin), and open one page in each context.', async () => {
        [{ context: firstContext, page: firstPage }, { context: secondContext, page: secondPage }] =
          await Promise.all([
            openPage({ httpCredentials: httpAuth }),
            openPage({ httpCredentials: httpAuth }),
          ]);

        // expect: Both contexts and pages are created without errors.
        expect(firstContext).toBeTruthy();
        expect(secondContext).toBeTruthy();
        expect(firstPage).toBeTruthy();
        expect(secondPage).toBeTruthy();
      });

      await test.step('Navigate both pages to https://the-internet.herokuapp.com/digest_auth concurrently and capture both responses.', async () => {
        const [firstResponse, secondResponse] = await Promise.all([
          firstPage.goto('/digest_auth'),
          secondPage.goto('/digest_auth'),
        ]);

        // expect: Both navigation responses have status 200.
        expect(firstResponse).not.toBeNull();
        expect(secondResponse).not.toBeNull();
        expect(firstResponse!.status()).toBe(200);
        expect(secondResponse!.status()).toBe(200);

        // expect: Both pages show heading 'Digest Auth' and the congratulations text.
        await expect(
          firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(firstPage.getByText(CONGRATULATIONS)).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();

        // expect: Both page URLs are https://the-internet.herokuapp.com/digest_auth and both page titles are 'The Internet'.
        await expect(firstPage).toHaveURL('/digest_auth');
        await expect(secondPage).toHaveURL('/digest_auth');
        await expect(firstPage).toHaveTitle('The Internet');
        await expect(secondPage).toHaveTitle('The Internet');
      });

      await test.step('Reload both pages concurrently and capture both responses.', async () => {
        const [firstReloadResponse, secondReloadResponse] = await Promise.all([
          firstPage.reload(),
          secondPage.reload(),
        ]);

        // expect: Both reload responses have status 200.
        expect(firstReloadResponse).not.toBeNull();
        expect(secondReloadResponse).not.toBeNull();
        expect(firstReloadResponse!.status()).toBe(200);
        expect(secondReloadResponse!.status()).toBe(200);

        // expect: Both pages keep heading 'Digest Auth' and the congratulations text visible.
        await expect(
          firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(firstPage.getByText(CONGRATULATIONS)).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From context-isolation.spec.ts
test.describe('context-isolation', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test('@regression Authentication does not leak to a new browser context', async ({
      openPage,
    }) => {
      let contextB: import('@playwright/test').BrowserContext;
      let pageB: import('@playwright/test').Page;

      await test.step('In a fresh browser context A with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com...', async () => {
        const { page: pageA } = await openPage({ httpCredentials: httpAuth });
        const responseA = await pageA.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(responseA).not.toBeNull();
        expect(responseA!.status()).toBe(200);

        // expect: Heading 'Digest Auth' is visible.
        await expect(pageA.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      });

      await test.step('Create a new fresh browser context B with no httpCredentials and navigate to https://the-internet.herokuapp.com/diges...', async () => {
        ({ context: contextB, page: pageB } = await openPage());
        const responseB = await pageB.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(responseB).not.toBeNull();
        expect(responseB!.status()).toBe(401);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth; the page title is empty and the page body is empty.
        await expect(pageB).toHaveURL('/digest_auth');
        await expect(pageB).toHaveTitle('');
        await expect(pageB.locator('body')).toBeEmpty();

        // expect: Heading 'Digest Auth' and the congratulations text are not present.
        await expect(pageB.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
        await expect(pageB.getByText(CONGRATULATIONS)).toHaveCount(0);
      });

      await test.step("In context B, call context.setHTTPCredentials({ username: 'admin', password: 'admin' }) and navigate to https://the-i...", async () => {
        await contextB.setHTTPCredentials(httpAuth);
        const authenticatedResponseB = await pageB.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(authenticatedResponseB).not.toBeNull();
        expect(authenticatedResponseB!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(pageB.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(pageB.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From credential-caching.spec.ts
test.describe('credential-caching', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Successful digest credentials are cached per origin in the browser context', async ({
      context,
      page,
      openPage,
    }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Call context.setHTTPCredentials(null), then navigate to https://the-internet.herokuapp.com/digest_auth again and capt...', async () => {
        await context.setHTTPCredentials(null);
        const afterClearingResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(afterClearingResponse).not.toBeNull();
        expect(afterClearingResponse!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text remain visible (the browser context has cached the successful credentials for this origin).
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('In a new fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.c...', async () => {
        const { context: secondContext, page: secondPage } = await openPage({
          httpCredentials: httpAuth,
        });
        const firstNavigationResponse = await secondPage.goto('/digest_auth');

        // expect: The first navigation returns 200 with heading 'Digest Auth' and the congratulations text visible.
        expect(firstNavigationResponse).not.toBeNull();
        expect(firstNavigationResponse!.status()).toBe(200);
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();

        await secondContext.setHTTPCredentials({
          username: 'admin',
          password: 'wrong',
        });
        const changedCredentialsResponse = await secondPage.goto('/digest_auth');

        // expect: The navigation after changing credentials still returns 200 with heading 'Digest Auth' and the congratulations text visible (changing credentials after a successful authentication has no effect for the already authenticated origin in this context).
        expect(changedCredentialsResponse).not.toBeNull();
        expect(changedCredentialsResponse!.status()).toBe(200);
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From credential-exact-match.spec.ts
test.describe('credential-exact-match', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Credentials must match exactly (case-sensitive and whitespace-sensitive)', async ({
      openPage,
    }) => {
      await test.step("In a fresh browser context with httpCredentials username 'Admin' and password 'admin', navigate to https://the-intern...", async () => {
        const { page: uppercaseUsernamePage } = await openPage({
          httpCredentials: { username: 'Admin', password: 'admin' },
        });
        const uppercaseUsernameResponse = await uppercaseUsernamePage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(uppercaseUsernameResponse).not.toBeNull();
        expect(uppercaseUsernameResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
        await expect(
          uppercaseUsernamePage.getByRole('heading', { name: 'Digest Auth' }),
        ).toHaveCount(0);
        await expect(uppercaseUsernamePage.getByText(CONGRATULATIONS)).toHaveCount(0);
        await expect(uppercaseUsernamePage.locator('body')).toBeEmpty();
      });

      await test.step("In a new fresh browser context with httpCredentials username 'admin' and password 'Admin', navigate to https://the-in...", async () => {
        const { page: uppercasePasswordPage } = await openPage({
          httpCredentials: { username: 'admin', password: 'Admin' },
        });
        const uppercasePasswordResponse = await uppercasePasswordPage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(uppercasePasswordResponse).not.toBeNull();
        expect(uppercasePasswordResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
        await expect(
          uppercasePasswordPage.getByRole('heading', { name: 'Digest Auth' }),
        ).toHaveCount(0);
        await expect(uppercasePasswordPage.getByText(CONGRATULATIONS)).toHaveCount(0);
        await expect(uppercasePasswordPage.locator('body')).toBeEmpty();
      });

      await test.step("In a new fresh browser context with httpCredentials username 'admin ' (trailing space) and password 'admin', navigate...", async () => {
        const { page: trailingSpaceUsernamePage } = await openPage({
          httpCredentials: { username: 'admin ', password: 'admin' },
        });
        const trailingSpaceUsernameResponse = await trailingSpaceUsernamePage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(trailingSpaceUsernameResponse).not.toBeNull();
        expect(trailingSpaceUsernameResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
        await expect(
          trailingSpaceUsernamePage.getByRole('heading', { name: 'Digest Auth' }),
        ).toHaveCount(0);
        await expect(trailingSpaceUsernamePage.getByText(CONGRATULATIONS)).toHaveCount(0);
        await expect(trailingSpaceUsernamePage.locator('body')).toBeEmpty();
      });

      await test.step("In a new fresh browser context with httpCredentials username 'admin' and password 'admin ' (trailing space), navigate...", async () => {
        const { page: trailingSpacePasswordPage } = await openPage({
          httpCredentials: { username: 'admin', password: 'admin ' },
        });
        const trailingSpacePasswordResponse = await trailingSpacePasswordPage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(trailingSpacePasswordResponse).not.toBeNull();
        expect(trailingSpacePasswordResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
        await expect(
          trailingSpacePasswordPage.getByRole('heading', { name: 'Digest Auth' }),
        ).toHaveCount(0);
        await expect(trailingSpacePasswordPage.getByText(CONGRATULATIONS)).toHaveCount(0);
        await expect(trailingSpacePasswordPage.locator('body')).toBeEmpty();
      });
    });
  });
});

// From credentials-after-unauth.spec.ts
test.describe('credentials-after-unauth', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test('@regression Supplying valid credentials after an unauthenticated attempt unlocks the page', async ({
      openPage,
    }) => {
      let context: import('@playwright/test').BrowserContext;
      let page: import('@playwright/test').Page;

      await test.step('In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/digest_auth and ca...', async () => {
        ({ context, page } = await openPage());
        const unauthenticatedResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(unauthenticatedResponse).not.toBeNull();
        expect(unauthenticatedResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' is not present and the page body is empty.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
        await expect(page.locator('body')).toBeEmpty();
      });

      await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp...", async () => {
        await context.setHTTPCredentials(httpAuth);
        const authenticatedResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(authenticatedResponse).not.toBeNull();
        expect(authenticatedResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
        await expect(page).toHaveURL('/digest_auth');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From credentials-after-wrong.spec.ts
test.describe('credentials-after-wrong', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test.use({ httpCredentials: httpAuthWrong });

    test('@regression Correcting wrong credentials in the same context unlocks the page', async ({
      context,
      page,
    }) => {
      await test.step("In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-intern...", async () => {
        const wrongCredentialsResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(wrongCredentialsResponse).not.toBeNull();
        expect(wrongCredentialsResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' is not present.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toHaveCount(0);
      });

      await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp...", async () => {
        await context.setHTTPCredentials(httpAuth);
        const correctedResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(correctedResponse).not.toBeNull();
        expect(correctedResponse!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Reload the page and capture the reload response.', async () => {
        const reloadResponse = await page.reload();

        // expect: The reload response status is 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text remain visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From empty-credentials.spec.ts
test.describe('empty-credentials', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Empty credentials are rejected', async ({ openPage }) => {
      await test.step("In a fresh browser context with httpCredentials username '' and password '', navigate to https://the-internet.herokua...", async () => {
        const { page: emptyCredentialsPage } = await openPage({
          httpCredentials: { username: '', password: '' },
        });
        const emptyCredentialsResponse = await emptyCredentialsPage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(emptyCredentialsResponse).not.toBeNull();
        expect(emptyCredentialsResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.
        await expect(
          emptyCredentialsPage.getByRole('heading', { name: 'Digest Auth' }),
        ).toHaveCount(0);
        await expect(
          emptyCredentialsPage.getByText('Congratulations! You must have the proper credentials.'),
        ).toHaveCount(0);
        await expect(emptyCredentialsPage.locator('body')).toBeEmpty();
      });

      await test.step("In a new fresh browser context with httpCredentials username 'admin' and password '', navigate to https://the-interne...", async () => {
        const { page: emptyPasswordPage } = await openPage({
          httpCredentials: { username: 'admin', password: '' },
        });
        const emptyPasswordResponse = await emptyPasswordPage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(emptyPasswordResponse).not.toBeNull();
        expect(emptyPasswordResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.
        await expect(emptyPasswordPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(
          0,
        );
        await expect(
          emptyPasswordPage.getByText('Congratulations! You must have the proper credentials.'),
        ).toHaveCount(0);
        await expect(emptyPasswordPage.locator('body')).toBeEmpty();
      });
    });
  });
});

// From history-navigation.spec.ts
test.describe('history-navigation', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Browser history back and forward preserve authentication', async ({
      page,
    }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading 'Digest Auth' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      });

      await test.step("Click the 'The Internet: home' link.", async () => {
        await page.getByRole('link', { name: 'The Internet: home' }).click();

        // expect: The page URL is https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: Heading 'Welcome to the-internet' is visible.
        await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
      });

      await test.step('Go back in browser history (page.goBack()) and capture the response.', async () => {
        const backResponse = await page.goBack();

        // expect: The response status is 200.
        expect(backResponse).not.toBeNull();
        expect(backResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
        await expect(page).toHaveURL('/digest_auth');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Go forward in browser history (page.goForward()) and capture the response.', async () => {
        const forwardResponse = await page.goForward();

        // expect: The response status is 200.
        expect(forwardResponse).not.toBeNull();
        expect(forwardResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: Heading 'Welcome to the-internet' is visible.
        await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
      });
    });
  });
});

// From navigate-away-and-return.spec.ts
test.describe('navigate-away-and-return', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Navigate away to the home page and return with credentials', async ({
      page,
    }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading 'Digest Auth' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/ and capture the navigation response.', async () => {
        const homeResponse = await page.goto('/');

        // expect: The navigation response status is 200.
        expect(homeResponse).not.toBeNull();
        expect(homeResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: Heading 'Welcome to the-internet' is visible and the page title is 'The Internet'.
        await expect(page.getByRole('heading', { name: 'Welcome to the-internet' })).toBeVisible();
        await expect(page).toHaveTitle('The Internet');
      });

      await test.step('Navigate back to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.', async () => {
        const returnResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(returnResponse).not.toBeNull();
        expect(returnResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
        await expect(page).toHaveURL('/digest_auth');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From non-digest-authorization-header.spec.ts
test.describe('non-digest-authorization-header', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Non-Digest and malformed Authorization headers are rejected', async ({
      request,
    }) => {
      await test.step('Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/digest_auth with hea...', async () => {
        const basicResponse = await request.get('/digest_auth', {
          headers: { Authorization: 'Basic YWRtaW46YWRtaW4=' },
        });

        // expect: Response status is 400.
        expect(basicResponse.status()).toBe(400);

        // expect: The content-type header is text/plain and the response body is empty (0 bytes).
        expect(basicResponse.headers()['content-type']).toContain('text/plain');
        expect(await basicResponse.body()).toHaveLength(0);

        // expect: No www-authenticate Digest challenge is returned.
        expect(basicResponse.headers()['www-authenticate']).toBeUndefined();
      });

      await test.step('Send a GET request to the same URL with header Authorization: Bearer admin.', async () => {
        const bearerResponse = await request.get('/digest_auth', {
          headers: { Authorization: 'Bearer admin' },
        });

        // expect: Response status is 400.
        expect(bearerResponse.status()).toBe(400);

        // expect: The content-type header is text/plain and the response body is empty (0 bytes).
        expect(bearerResponse.headers()['content-type']).toContain('text/plain');
        expect(await bearerResponse.body()).toHaveLength(0);
      });

      await test.step('Send a GET request to the same URL with header Authorization: Digest username="admin", realm="Protected Area", nonce=...', async () => {
        const malformedDigestResponse = await request.get('/digest_auth', {
          headers: {
            Authorization:
              'Digest username="admin", realm="Protected Area", nonce="abc", uri="/digest_auth", response="0000"',
          },
        });

        // expect: Response status is 400.
        expect(malformedDigestResponse.status()).toBe(400);

        // expect: The content-type header is text/plain and the response body is empty (0 bytes).
        expect(malformedDigestResponse.headers()['content-type']).toContain('text/plain');
        expect(await malformedDigestResponse.body()).toHaveLength(0);
      });
    });
  });
});

// From origin-scoped-credentials.spec.ts
test.describe('origin-scoped-credentials', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Credentials scoped to another origin are not sent', async ({ openPage }) => {
      await test.step("In a fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: 'https://examp...", async () => {
        const { page: otherOriginPage } = await openPage({
          httpCredentials: [
            { username: 'admin', password: 'admin', origin: 'https://example.com' },
          ],
        });
        const otherOriginResponse = await otherOriginPage.goto('/digest_auth');

        // expect: The navigation response status is 401.
        expect(otherOriginResponse).not.toBeNull();
        expect(otherOriginResponse!.status()).toBe(401);

        // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
        await expect(otherOriginPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
        await expect(otherOriginPage.getByText(CONGRATULATIONS)).toHaveCount(0);
        await expect(otherOriginPage.locator('body')).toBeEmpty();
      });

      await test.step("In a new fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: '' }], nav...", async () => {
        const { page: matchingOriginPage } = await openPage({
          httpCredentials: [
            {
              username: 'admin',
              password: 'admin',
              origin: '',
            },
          ],
        });
        const matchingOriginResponse = await matchingOriginPage.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(matchingOriginResponse).not.toBeNull();
        expect(matchingOriginResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
        await expect(matchingOriginPage).toHaveURL('/digest_auth');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(
          matchingOriginPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(matchingOriginPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From reload-authenticated.spec.ts
test.describe('reload-authenticated', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Reload keeps authenticated access', async ({ page }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Reload the page and capture the reload response.', async () => {
        const reloadResponse = await page.reload();

        // expect: The reload response status is 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
        await expect(page).toHaveURL('/digest_auth');

        // expect: The page title is 'The Internet'; heading 'Digest Auth' and the congratulations text remain visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From repeated-reloads.spec.ts
test.describe('repeated-reloads', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Isolation', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Repeated reloads remain authenticated', async ({ page }) => {
      let recordedBodyText: string;

      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');
        recordedBodyText = await page.locator('body').innerText();

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Reload the page three times in sequence, capturing each reload response.', async () => {
        for (let reloadIndex = 1; reloadIndex <= 3; reloadIndex++) {
          const reloadResponse = await page.reload();

          // expect: Each of the three reload responses has status 200.
          expect(reloadResponse).not.toBeNull();
          expect(reloadResponse!.status()).toBe(200);

          // expect: After each reload, heading 'Digest Auth' and the congratulations text are visible.
          await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
          await expect(page.getByText(CONGRATULATIONS)).toBeVisible();

          // expect: After each reload, the page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
          await expect(page).toHaveURL('/digest_auth');
          await expect(page).toHaveTitle('The Internet');

          // expect: The recorded body text is identical on every load.
          const reloadedBodyText = page.locator('body');
          await expect(reloadedBodyText).toHaveText(recordedBodyText);
        }
      });
    });
  });
});

// From second-page-same-context.spec.ts
test.describe('second-page-same-context', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Second page in the same authenticated context is authenticated', async ({
      page: firstPage,
      context,
    }) => {
      let secondPage: import('@playwright/test').Page;

      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), open a first page and navigate to https://the-in...', async () => {
        const firstResponse = await firstPage.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(firstResponse).not.toBeNull();
        expect(firstResponse!.status()).toBe(200);

        // expect: Heading 'Digest Auth' is visible.
        await expect(
          firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
      });

      await test.step('Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/digest_auth.', async () => {
        secondPage = await context.newPage();
        const secondResponse = await secondPage.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(secondResponse).not.toBeNull();
        expect(secondResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
        await expect(secondPage).toHaveURL('/digest_auth');
        await expect(secondPage).toHaveTitle('The Internet');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Reload the second page and capture the reload response.', async () => {
        const reloadResponse = await secondPage.reload();

        // expect: The reload response status is 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: Heading 'Digest Auth' and the congratulations text remain visible.
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' }),
        ).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From success-page-content.spec.ts
test.describe('success-page-content', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Success page content and links', async ({ page }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const response = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Heading level 3 'Digest Auth' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
      });

      await test.step('Inspect the header and main content area (#content).', async () => {
        // expect: Link 'Skip to content' is present with href '#content'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeAttached();
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Link 'The Internet: home' is visible with href '/'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');

        // expect: Heading 'Digest Auth' is the only heading inside #content, and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'
        const content = page.locator('#content');
        await expect(content.getByRole('heading')).toHaveCount(1);
        await expect(content.getByRole('heading', { name: 'Digest Auth' })).toBeVisible();
        await expect(content.getByRole('paragraph')).toHaveCount(1);
        await expect(content.getByRole('paragraph')).toHaveText(CONGRATULATIONS);
      });

      await test.step('Inspect the footer (#page-footer).', async () => {
        // expect: Link 'Elemental Selenium' is visible with href 'https://elementalselenium.com/'.
        const footer = page.locator('#page-footer');
        const elementalSeleniumLink = footer.getByRole('link', { name: 'Elemental Selenium' });
        await expect(elementalSeleniumLink).toBeVisible();
        await expect(elementalSeleniumLink).toHaveAttribute(
          'href',
          'https://elementalselenium.com/',
        );

        // expect: Link 'Sauce Labs' is visible with href 'https://saucelabs.com/'.
        const sauceLabsLink = footer.getByRole('link', { name: 'Sauce Labs' });
        await expect(sauceLabsLink).toBeVisible();
        await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');
      });
    });
  });
});

// From unauthenticated-401.spec.ts
test.describe('unauthenticated-401', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Direct navigation without credentials returns 401 and shows no protected content', async ({
      page,
    }) => {
      // 1. In a fresh browser context with no httpCredentials configured, navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(401);

      // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: The page title is empty and the page body is empty.
      await expect(page).toHaveTitle('');
      await expect(page.locator('body')).toBeEmpty();

      // expect: Heading 'Digest Auth' is not present and the text 'Congratulations! You must have the proper credentials.' is not present.
      await expect(page.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
      await expect(
        page.getByText('Congratulations! You must have the proper credentials.'),
      ).toHaveCount(0);
    });
  });
});

// From url-variants.spec.ts
test.describe('url-variants', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Query string and trailing slash variants render the same protected page', async ({
      page,
    }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/d...', async () => {
        const queryResponse = await page.goto('/digest_auth?foo=bar');

        // expect: The navigation response status is 200.
        expect(queryResponse).not.toBeNull();
        expect(queryResponse!.status()).toBe(200);

        // expect: The page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/digest_auth/ (trailing slash) and capture the navigation response.', async () => {
        const trailingSlashResponse = await page.goto('/digest_auth/');

        // expect: The navigation response status is 200.
        expect(trailingSlashResponse).not.toBeNull();
        expect(trailingSlashResponse!.status()).toBe(200);

        // expect: The page URL ends with '/digest_auth/'.
        await expect(page).toHaveURL(/\/digest_auth\/$/);

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.', async () => {
        const baseResponse = await page.goto('/digest_auth');

        // expect: The navigation response status is 200.
        expect(baseResponse).not.toBeNull();
        expect(baseResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
        await expect(page).toHaveURL('/digest_auth');

        // expect: Heading 'Digest Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From wrong-password.spec.ts
test.describe('wrong-password', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test.use({ httpCredentials: httpAuthWrong });

    test('@regression Wrong password is rejected', async ({ page }) => {
      // 1. In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(401);

      // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: The page title is empty and the page body is empty.
      await expect(page).toHaveTitle('');
      await expect(page.locator('body')).toBeEmpty();

      // expect: Heading 'Digest Auth' is not present and the congratulations text is not present.
      await expect(page.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
      await expect(
        page.getByText('Congratulations! You must have the proper credentials.'),
      ).toHaveCount(0);
    });
  });
});

// From wrong-username.spec.ts
test.describe('wrong-username', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test.use({ httpCredentials: httpAuthWrongUsername });

    test('@regression Wrong username is rejected', async ({ page }) => {
      // 1. In a fresh browser context with httpCredentials username 'wrong' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
      const response = await page.goto('/digest_auth');

      // expect: The navigation response status is 401.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(401);

      // expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
      await expect(page).toHaveURL('/digest_auth');

      // expect: The page title is empty and the page body is empty.
      await expect(page).toHaveTitle('');
      await expect(page.locator('body')).toBeEmpty();

      // expect: Heading 'Digest Auth' is not present and the congratulations text is not present.
      await expect(page.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(0);
      await expect(
        page.getByText('Congratulations! You must have the proper credentials.'),
      ).toHaveCount(0);
    });
  });
});
