// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { httpAuth, httpAuthWrong } from '../../data/users';
import { fullUrl } from '../../data/urls';

// From authenticated-success.spec.ts
test.describe('authenticated-success', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Valid Basic credentials open the success page', async ({ page }) => {
      await test.step('Navigate to /basic_auth with valid credentials and capture the response', async () => {
        const response = await page.goto('/basic_auth');
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);
        expect(response!.headers()['content-type']).toBe('text/html;charset=utf-8');
      });

      await test.step('Verify URL, title, heading, congratulations paragraph, and footer', async () => {
        await expect(page).toHaveURL('/basic_auth');
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();

        const paragraph = page.locator('#content').getByRole('paragraph');
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toHaveText(CONGRATULATIONS);

        const footer = page.locator('#page-footer');
        await expect(footer).toBeVisible();
        await expect(footer).toContainText('Powered by Elemental Selenium and Sauce Labs');
      });
    });
  });
});

// From authorization-header-variants.spec.ts
test.describe('authorization-header-variants', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Non-Basic and malformed Authorization headers are rejected', async ({
      request,
    }) => {
      await test.step('Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/basic_auth with head...', async () => {
        const bearerResponse = await request.get('/basic_auth', {
          headers: { Authorization: 'Bearer YWRtaW46YWRtaW4=' },
        });

        // expect: Response status is 401.
        expect(bearerResponse.status()).toBe(401);

        // expect: The www-authenticate header equals 'Basic realm="Restricted Area"'.
        expect(bearerResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

        // expect: The response body text is 'Not authorized'.
        expect((await bearerResponse.text()).trim()).toBe('Not authorized');
      });

      await test.step('Send a GET request to the same URL with header Authorization: Basic !!!notbase64 (a malformed Basic header).', async () => {
        const malformedResponse = await request.get('/basic_auth', {
          headers: { Authorization: 'Basic !!!notbase64' },
        });

        // expect: Response status is 401.
        expect(malformedResponse.status()).toBe(401);

        // expect: The response body text is 'Not authorized'.
        expect((await malformedResponse.text()).trim()).toBe('Not authorized');
      });

      await test.step("Send a GET request to the same URL with header Authorization: Basic YWRtaW46YWRtaW4= (base64 of 'admin:admin') and an...", async () => {
        const validResponse = await request.get('/basic_auth', {
          headers: { Authorization: 'Basic YWRtaW46YWRtaW4=' },
        });
        const wrongResponse = await request.get('/basic_auth', {
          headers: { Authorization: 'Basic YWRtaW46d3Jvbmc=' },
        });

        // expect: The request with 'admin:admin' returns status 200 and the response body contains the 'Basic Auth' heading and the congratulations text.
        expect(validResponse.status()).toBe(200);
        const validBody = await validResponse.text();
        expect(validBody).toContain('Basic Auth');
        expect(validBody).toContain(CONGRATULATIONS);

        // expect: The request with 'admin:wrong' returns status 401 with the body 'Not authorized'.
        expect(wrongResponse.status()).toBe(401);
        expect((await wrongResponse.text()).trim()).toBe('Not authorized');
      });
    });
  });
});

// From challenge-header.spec.ts
test.describe('challenge-header', () => {
  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Unauthenticated request receives a Basic authentication challenge', async ({
      request,
    }) => {
      await test.step('Using a Playwright API request context with no credentials, send a GET request to https://the-internet.herokuapp.com/...', async () => {
        const firstResponse = await request.get('/basic_auth');

        // expect: Response status is 401.
        expect(firstResponse.status()).toBe(401);

        // expect: The www-authenticate response header is exactly 'Basic realm="Restricted Area"'.
        expect(firstResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

        // expect: The content-type header is 'text/html;charset=utf-8' and content-length is '15'.
        expect(firstResponse.headers()['content-type']).toBe('text/html;charset=utf-8');
        expect(firstResponse.headers()['content-length']).toBe('15');

        // expect: The response body text is 'Not authorized' (a trailing newline may be present).
        expect((await firstResponse.text()).trim()).toBe('Not authorized');
      });

      await test.step('Send a second unauthenticated GET request to the same URL and inspect the response.', async () => {
        const secondResponse = await request.get('/basic_auth');

        // expect: Response status is 401.
        expect(secondResponse.status()).toBe(401);

        // expect: The www-authenticate header again equals 'Basic realm="Restricted Area"', showing no authentication state is carried between requests.
        expect(secondResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');
      });
    });
  });
});

// From credential-caching-and-isolation.spec.ts
test.describe('credential-caching-and-isolation', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Context Isolation', () => {
    test('@regression Successful credentials are cached per origin and isolated per context', async ({
      openPage,
    }) => {
      let context: import('@playwright/test').BrowserContext;
      let page: import('@playwright/test').Page;

      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
        ({ context, page } = await openPage({ httpCredentials: httpAuth }));
        const initialResponse = await page.goto('/basic_auth');

        // expect: The navigation response status is 200 and heading 'Basic Auth' is visible.
        expect(initialResponse).not.toBeNull();
        expect(initialResponse!.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      });

      await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'wrong' }), navigate to https://the-internet.herokuapp...", async () => {
        await context.setHTTPCredentials({ username: 'admin', password: 'wrong' });
        const wrongResponse = await page.goto('/basic_auth');
        await context.setHTTPCredentials(null);
        const clearedResponse = await page.goto('/basic_auth');

        // expect: Both navigations still return status 200 with heading 'Basic Auth' and the congratulations text visible (Chromium has cached the successful Basic credentials for this origin in the context).
        expect(wrongResponse).not.toBeNull();
        expect(wrongResponse!.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
        expect(clearedResponse).not.toBeNull();
        expect(clearedResponse!.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/basic_auth.', async () => {
        const secondPage = await context.newPage();
        const secondResponse = await secondPage.goto('/basic_auth');

        // expect: The navigation response status is 200.
        expect(secondResponse).not.toBeNull();
        expect(secondResponse!.status()).toBe(200);

        // expect: Heading 'Basic Auth' and the congratulations text are visible on the second page.
        await expect(
          secondPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
        ).toBeVisible();
        await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('In a new fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and...', async () => {
        const { page: freshPage } = await openPage();
        const freshResponse = await freshPage.goto('/basic_auth');

        // expect: The navigation response status is 401 and the page body text is 'Not authorized'.
        expect(freshResponse).not.toBeNull();
        expect(freshResponse!.status()).toBe(401);
        await expect(freshPage.locator('body')).toHaveText('Not authorized');

        // expect: Heading 'Basic Auth' is not present (authentication does not leak to a new context).
        await expect(freshPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
      });
    });
  });
});

// From credentials-after-failure.spec.ts
test.describe('credentials-after-failure', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Credential Lifecycle, Caching, and Context Isolation', () => {
    test('@regression Supplying or correcting credentials after a failed attempt unlocks the page', async ({
      openPage,
    }) => {
      let context: import('@playwright/test').BrowserContext;
      let page: import('@playwright/test').Page;

      await test.step('In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and cap...', async () => {
        ({ context, page } = await openPage());
        const unauthenticatedResponse = await page.goto('/basic_auth');

        // expect: The navigation response status is 401 and the page body text is 'Not authorized'.
        expect(unauthenticatedResponse).not.toBeNull();
        expect(unauthenticatedResponse!.status()).toBe(401);
        await expect(page.locator('body')).toHaveText('Not authorized');

        // expect: Heading 'Basic Auth' is not present.
        await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
      });

      await test.step("Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp...", async () => {
        await context.setHTTPCredentials({ username: 'admin', password: 'admin' });
        const authenticatedResponse = await page.goto('/basic_auth');

        // expect: The navigation response status is 200.
        expect(authenticatedResponse).not.toBeNull();
        expect(authenticatedResponse!.status()).toBe(200);

        // expect: The page URL is https://the-internet.herokuapp.com/basic_auth and heading 'Basic Auth' with the congratulations text are visible.
        await expect(page).toHaveURL('/basic_auth');
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step("In a new fresh browser context with httpCredentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/b...", async () => {
        const { context: correctedContext, page: correctedPage } = await openPage({
          httpCredentials: httpAuthWrong,
        });
        const failedResponse = await correctedPage.goto('/basic_auth');
        expect(failedResponse).not.toBeNull();
        expect(failedResponse!.status()).toBe(401);

        await correctedContext.setHTTPCredentials({ username: 'admin', password: 'admin' });
        const correctedResponse = await correctedPage.goto('/basic_auth');

        // expect: The navigation after correcting credentials returns status 200 with heading 'Basic Auth' and the congratulations text visible.
        expect(correctedResponse).not.toBeNull();
        expect(correctedResponse!.status()).toBe(200);
        await expect(
          correctedPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
        ).toBeVisible();
        await expect(correctedPage.getByText(CONGRATULATIONS)).toBeVisible();

        const reloadResponse = await correctedPage.reload();

        // expect: The reload also returns status 200 with the same content.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);
        await expect(
          correctedPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
        ).toBeVisible();
        await expect(correctedPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});

// From invalid-credentials.spec.ts
test.describe('invalid-credentials', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Wrong, empty, and case-mismatched credentials are rejected', async ({
      openPage,
    }) => {
      await test.step("In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-intern...", async () => {
        const { page: wrongPage } = await openPage({ httpCredentials: httpAuthWrong });
        const wrongResponse = await wrongPage.goto('/basic_auth');

        // expect: The navigation response status is 401.
        expect(wrongResponse).not.toBeNull();
        expect(wrongResponse!.status()).toBe(401);

        // expect: The page body text is 'Not authorized' and the page title is empty.
        await expect(wrongPage.locator('body')).toHaveText('Not authorized');
        await expect(wrongPage).toHaveTitle('');

        // expect: Heading 'Basic Auth' and the congratulations text are not present.
        await expect(wrongPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
        await expect(wrongPage.getByText(CONGRATULATIONS)).toHaveCount(0);
      });

      await test.step("In separate fresh browser contexts, navigate to https://the-internet.herokuapp.com/basic_auth with credentials 'wrong...", async () => {
        const credentialVariants = [
          { username: 'wrong', password: 'admin' },
          { username: '', password: '' },
          { username: 'admin', password: '' },
          { username: 'Admin', password: 'admin' },
          { username: 'admin', password: 'Admin' },
          { username: 'admin ', password: 'admin' },
          { username: 'admin', password: 'admin ' },
        ];

        for (const credentials of credentialVariants) {
          const { page } = await openPage({ httpCredentials: credentials });
          const response = await page.goto('/basic_auth');

          // expect: Every configuration returns a navigation response with status 401.
          expect(response).not.toBeNull();
          expect(response!.status()).toBe(401);

          // expect: In every case the page body text is 'Not authorized' and heading 'Basic Auth' is never rendered.
          await expect(page.locator('body')).toHaveText('Not authorized');
          await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
        }
      });

      await test.step("In a fresh browser context with credentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/basic_aut...", async () => {
        const { page: trailingSlashPage } = await openPage({ httpCredentials: httpAuthWrong });
        const trailingSlashResponse = await trailingSlashPage.goto('/basic_auth/');

        // expect: The navigation response status is 401, showing the trailing-slash path is equally protected.
        expect(trailingSlashResponse).not.toBeNull();
        expect(trailingSlashResponse!.status()).toBe(401);

        // expect: Heading 'Basic Auth' is not present.
        await expect(trailingSlashPage.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
      });
    });
  });
});

// From reload-and-navigation.spec.ts
test.describe('reload-and-navigation', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test.use({ httpCredentials: httpAuth });

    test('@regression Reload and navigation preserve authenticated access', async ({ page }) => {
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
        const initialResponse = await page.goto('/basic_auth');
        expect(initialResponse).not.toBeNull();
        expect(initialResponse!.status()).toBe(200);

        const reloadResponse = await page.reload();

        // expect: The reload response status is 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is 'The Internet'.
        await expect(page).toHaveURL('/basic_auth');
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Basic Auth' and the congratulations text remain visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step("Click the 'The Internet: home' link.", async () => {
        await page.getByRole('link', { name: 'The Internet: home' }).click();

        // expect: The page URL is https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: Heading level 1 'Welcome to the-internet' is visible and the page title is 'The Internet'.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
        await expect(page).toHaveTitle('The Internet');
      });

      await test.step('Go back in browser history (page.goBack()) and capture the response.', async () => {
        const backResponse = await page.goBack();

        // expect: The response status is 200 and the page URL is https://the-internet.herokuapp.com/basic_auth.
        expect(backResponse).not.toBeNull();
        expect(backResponse!.status()).toBe(200);
        await expect(page).toHaveURL('/basic_auth');

        // expect: Heading 'Basic Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Go forward in browser history (page.goForward()).', async () => {
        await page.goForward();

        // expect: The page URL is https://the-internet.herokuapp.com/ and heading 'Welcome to the-internet' is visible.
        await expect(page).toHaveURL('/');
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/basic_auth again and capture the response.', async () => {
        const finalResponse = await page.goto('/basic_auth');

        // expect: The navigation response status is 200.
        expect(finalResponse).not.toBeNull();
        expect(finalResponse!.status()).toBe(200);

        // expect: Heading 'Basic Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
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
      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
        const response = await page.goto('/basic_auth');

        // expect: The navigation response status is 200 and heading level 3 'Basic Auth' is visible.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
      });

      await test.step('Inspect the header links and the #content region.', async () => {
        // expect: Link 'Skip to content' is present with href '#content'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeAttached();
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: Heading 'Basic Auth' is the only heading inside #content and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'.
        const content = page.locator('#content');
        await expect(content.getByRole('heading')).toHaveCount(1);
        await expect(content.getByRole('heading', { name: 'Basic Auth' })).toBeVisible();
        await expect(content.getByRole('paragraph')).toHaveCount(1);
        await expect(content.getByRole('paragraph')).toHaveText(CONGRATULATIONS);
      });

      await test.step('Inspect the footer (#page-footer).', async () => {
        const footer = page.locator('#page-footer');

        // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and opens in a new tab (target='_blank').
        const elementalSeleniumLink = footer.getByRole('link', { name: 'Elemental Selenium' });
        await expect(elementalSeleniumLink).toHaveAttribute(
          'href',
          'https://elementalselenium.com/',
        );
        await expect(elementalSeleniumLink).toHaveAttribute('target', '_blank');

        // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and opens in a new tab (target='_blank').
        const sauceLabsLink = footer.getByRole('link', { name: 'Sauce Labs' });
        await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');
        await expect(sauceLabsLink).toHaveAttribute('target', '_blank');

        // expect: The footer text contains 'Powered by Elemental Selenium and Sauce Labs'.
        await expect(footer).toContainText('Powered by Elemental Selenium and Sauce Labs');
      });
    });
  });
});

// From unauthenticated-401.spec.ts
test.describe('unauthenticated-401', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Unauthenticated Access and Challenge Handling', () => {
    test('@regression Direct navigation without credentials returns 401 and shows no protected content', async ({
      openPage,
    }) => {
      let page: import('@playwright/test').Page;

      await test.step('In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and cap...', async () => {
        ({ page } = await openPage());
        const response = await page.goto('/basic_auth');

        // expect: The navigation response status is 401.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(401);

        // expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is empty.
        await expect(page).toHaveURL('/basic_auth');
        await expect(page).toHaveTitle('');

        // expect: The page body text is 'Not authorized'.
        await expect(page.locator('body')).toHaveText('Not authorized');

        // expect: Heading 'Basic Auth' and the text 'Congratulations! You must have the proper credentials.' are not present.
        await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
        await expect(page.getByText(CONGRATULATIONS)).toHaveCount(0);
      });

      await test.step('Reload the page and capture the reload response.', async () => {
        const reloadResponse = await page.reload();

        // expect: The reload response status is 401.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(401);

        // expect: The page body text is still 'Not authorized' and no protected content is rendered.
        await expect(page.locator('body')).toHaveText('Not authorized');
        await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);
        await expect(page.getByText(CONGRATULATIONS)).toHaveCount(0);
      });
    });
  });
});

// From url-variants.spec.ts
test.describe('url-variants', () => {
  const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

  test.describe('Authenticated Access and Page Content', () => {
    test('@regression Path variants and URL-embedded credentials render the protected page', async ({
      openPage,
    }) => {
      let page: import('@playwright/test').Page;

      await test.step('In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/b...', async () => {
        ({ page } = await openPage({ httpCredentials: httpAuth }));
        const queryResponse = await page.goto('/basic_auth?foo=bar');

        // expect: The navigation response status is 200 and the page title is 'The Internet'.
        expect(queryResponse).not.toBeNull();
        expect(queryResponse!.status()).toBe(200);
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Basic Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/basic_auth/ (trailing slash) and capture the navigation response.', async () => {
        const trailingSlashResponse = await page.goto('/basic_auth/');

        // expect: The navigation response status is 200 and the page URL ends with '/basic_auth/'.
        expect(trailingSlashResponse).not.toBeNull();
        expect(trailingSlashResponse!.status()).toBe(200);
        expect(page.url().endsWith('/basic_auth/')).toBe(true);

        // expect: Heading 'Basic Auth' and the congratulations text are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
        await expect(page.getByText(CONGRATULATIONS)).toBeVisible();
      });

      await test.step('In a new fresh browser context with no httpCredentials, navigate to https://admin:admin@the-internet.herokuapp.com/ba...', async () => {
        const { page: userinfoPage } = await openPage();
        const userinfoResponse = await userinfoPage.goto(
          fullUrl('/basic_auth').replace('://', '://admin:admin@'),
        );

        // expect: The navigation response status is 200.
        expect(userinfoResponse).not.toBeNull();
        expect(userinfoResponse!.status()).toBe(200);

        // expect: page.url() still contains the 'admin:admin@' userinfo and the path '/basic_auth'.
        expect(userinfoPage.url()).toContain('admin:admin@');
        expect(userinfoPage.url()).toContain('/basic_auth');

        // expect: Heading 'Basic Auth' and the congratulations text are visible.
        await expect(
          userinfoPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
        ).toBeVisible();
        await expect(userinfoPage.getByText(CONGRATULATIONS)).toBeVisible();
      });
    });
  });
});
