// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From redirector-back-forward-history.spec.ts
test.describe('redirector-back-forward-history', () => {
  test.describe('Redirect Link', () => {
    test('@regression Browser Back and Forward after the redirect', async ({ page }) => {
      let initialHistoryLength: number;

      await test.step('Navigate to https://the-internet.herokuapp.com/redirector.', async () => {
        await page.goto('/redirector');

        // expect: Heading 'Redirection' is visible.
        await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();

        // expect: Record history.length as N.
        initialHistoryLength = await page.evaluate(() => history.length);
        expect(initialHistoryLength).toBeGreaterThan(0);
      });

      await test.step('Click #redirect and wait for the destination page.', async () => {
        await page.locator('#redirect').click();
        await page.waitForURL(fullUrl('/status_codes'));
        await page.waitForLoadState('load');

        // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading 'Status Codes' is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: history.length is N+1 (the 302 does not add an extra history entry).
        expect(await page.evaluate(() => history.length)).toBe(initialHistoryLength + 1);
      });

      await test.step('Call page.goBack() and wait for load.', async () => {
        await page.goBack();
        await page.waitForLoadState('load');

        // expect: URL returns to https://the-internet.herokuapp.com/redirector.
        await expect(page).toHaveURL('/redirector');

        // expect: Heading 'Redirection' is visible.
        await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();
      });

      await test.step('Call page.goForward() and wait for load.', async () => {
        await page.goForward();
        await page.waitForLoadState('load');

        // expect: URL returns to https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading 'Status Codes' is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      });
    });
  });
});

// From redirector-click-follows-302.spec.ts
test.describe('redirector-click-follows-302', () => {
  test.describe('Redirect Link', () => {
    test('@regression Clicking "here" follows HTTP 302 to the Status Codes page', async ({
      page,
    }) => {
      type NavResponse = { url: string; status: number; location: string | undefined };
      let navResponses: NavResponse[];

      await test.step('Navigate to https://the-internet.herokuapp.com/redirector and begin recording navigation responses.', async () => {
        await page.goto('/redirector');
        navResponses = [];
        page.on('response', (response) => {
          if (response.request().isNavigationRequest()) {
            navResponses.push({
              url: response.url(),
              status: response.status(),
              location: response.headers()['location'],
            });
          }
        });

        // expect: URL is https://the-internet.herokuapp.com/redirector and #redirect is visible.
        await expect(page).toHaveURL('/redirector');
        await expect(page.locator('#redirect')).toBeVisible();
      });

      await test.step("Click #redirect ('here') and wait for the final page to load.", async () => {
        await page.locator('#redirect').click();
        await page.waitForURL(fullUrl('/status_codes'));
        await page.waitForLoadState('load');

        // expect: A navigation response for https://the-internet.herokuapp.com/redirect is observed with status 302 and Location header https://the-internet.herokuapp.com/status_codes.
        const redirectResponse = navResponses.find((r) => r.url === fullUrl('/redirect'));
        expect(redirectResponse).toBeDefined();
        expect(redirectResponse?.status).toBe(302);
        expect(redirectResponse?.location).toBe(fullUrl('/status_codes'));

        // expect: A navigation response for https://the-internet.herokuapp.com/status_codes is observed with status 200.
        const statusCodesResponse = navResponses.find((r) => r.url === fullUrl('/status_codes'));
        expect(statusCodesResponse).toBeDefined();
        expect(statusCodesResponse?.status).toBe(200);

        // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading 'Status Codes' is visible on the destination page.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      });
    });
  });
});

// From redirector-destination-reload.spec.ts
test.describe('redirector-destination-reload', () => {
  test.describe('Redirect Link', () => {
    test('@regression Reloading the destination does not re-trigger the redirect', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/redirector and click #redirect.', async () => {
        await page.goto('/redirector');
        await page.locator('#redirect').click();
        await page.waitForURL(fullUrl('/status_codes'));
        await page.waitForLoadState('load');

        // expect: Final URL is https://the-internet.herokuapp.com/status_codes with heading 'Status Codes'.
        await expect(page).toHaveURL('/status_codes');
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      });

      await test.step('Start recording navigation requests, then reload the page.', async () => {
        const navigationRequests: string[] = [];
        page.on('request', (request) => {
          if (request.isNavigationRequest()) {
            navigationRequests.push(request.url());
          }
        });

        await page.reload();

        // expect: URL remains https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading 'Status Codes' is visible and the status code list (200, 301, 404, 500) still renders.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        for (const code of ['200', '301', '404', '500']) {
          const link = page.locator('#content a').filter({ hasText: new RegExp(`^${code}$`) });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute('href', `status_codes/${code}`);
        }

        // expect: No navigation request to /redirect occurs during reload.
        expect(navigationRequests.some((url) => new URL(url).pathname === '/redirect')).toBe(false);
      });
    });
  });
});

// From redirector-direct-visit.spec.ts
test.describe('redirector-direct-visit', () => {
  test.describe('Redirect Link', () => {
    test('@regression Direct browser navigation to /redirect lands on /status_codes', async ({
      page,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/redirect in the browser and record navigation responses.', async () => {
        type NavResponse = { url: string; status: number; location: string | undefined };
        const navResponses: NavResponse[] = [];
        page.on('response', (response) => {
          if (response.request().isNavigationRequest()) {
            navResponses.push({
              url: response.url(),
              status: response.status(),
              location: response.headers()['location'],
            });
          }
        });

        await page.goto('/redirect');
        await page.waitForURL(fullUrl('/status_codes'));
        await page.waitForLoadState('load');

        // expect: A response for /redirect with status 302 and Location https://the-internet.herokuapp.com/status_codes is observed.
        const redirectResponse = navResponses.find((r) => r.url === fullUrl('/redirect'));
        expect(redirectResponse).toBeDefined();
        expect(redirectResponse?.status).toBe(302);
        expect(redirectResponse?.location).toBe(fullUrl('/status_codes'));

        // expect: A response for /status_codes with status 200 is observed.
        const statusCodesResponse = navResponses.find((r) => r.url === fullUrl('/status_codes'));
        expect(statusCodesResponse).toBeDefined();
        expect(statusCodesResponse?.status).toBe(200);

        // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');
      });

      await test.step('Inspect the rendered page.', async () => {
        // expect: Heading 'Status Codes' is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: The page text describes HTTP status codes and lists 200, 301, 404, and 500.
        const content = page.locator('#content');
        await expect(content).toContainText('HTTP status codes');
        for (const code of ['200', '301', '404', '500']) {
          await expect(content).toContainText(code);
        }
      });
    });
  });
});

// From redirector-initial-state.spec.ts
test.describe('redirector-initial-state', () => {
  test.describe('Redirect Link', () => {
    test('@regression Initial redirect page content and link target', async ({ page }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/redirector.', async () => {
        response = await page.goto('/redirector');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Redirection' is visible.
        await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();

        // expect: The paragraph explains the redirect and states to click "here" to trigger a redirect to the status codes page.
        const paragraph = page.locator('#content p');
        await expect(paragraph).toContainText(
          'This is separate from directly returning a redirection status code',
        );
        await expect(paragraph).toContainText(
          'to trigger a redirect (and be taken to the status codes page)',
        );
      });

      await test.step('Inspect the content link.', async () => {
        const contentLinks = page.locator('#content a');

        // expect: Exactly one content link exists: #redirect.
        await expect(contentLinks).toHaveCount(1);
        const redirect = page.locator('#content a#redirect');
        await expect(redirect).toHaveCount(1);

        // expect: Link text is 'here' and its href attribute is 'redirect'.
        await expect(redirect).toHaveText('here');
        await expect(redirect).toHaveAttribute('href', 'redirect');

        // expect: The resolved link URL is https://the-internet.herokuapp.com/redirect.
        expect(await redirect.evaluate((el) => (el as HTMLAnchorElement).href)).toBe(
          fullUrl('/redirect'),
        );
      });

      await test.step('Verify the page loaded successfully.', async () => {
        // expect: Navigation response status for /redirector is 200.
        expect(response?.status()).toBe(200);

        // expect: URL remains https://the-internet.herokuapp.com/redirector.
        await expect(page).toHaveURL('/redirector');
      });
    });
  });
});

// From redirector-invalid-paths.spec.ts
test.describe('redirector-invalid-paths', () => {
  test.describe('Redirect Link', () => {
    test('@regression Unknown and trailing-slash redirect paths return 404', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/redirector/ (trailing slash).', async () => {
        const redirectorSlash = await page.goto('/redirector/');

        // expect: Response status is 404.
        expect(redirectorSlash?.status()).toBe(404);

        // expect: URL stays https://the-internet.herokuapp.com/redirector/.
        await expect(page).toHaveURL('/redirector/');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/redirect/ (trailing slash).', async () => {
        const redirectSlash = await page.goto('/redirect/');

        // expect: Response status is 404.
        expect(redirectSlash?.status()).toBe(404);

        // expect: URL stays https://the-internet.herokuapp.com/redirect/.
        await expect(page).toHaveURL('/redirect/');
      });

      await test.step('Navigate back to https://the-internet.herokuapp.com/redirector (exact path).', async () => {
        const exact = await page.goto('/redirector');

        // expect: Response status is 200 and heading 'Redirection' is visible, confirming only exact paths work.
        expect(exact?.status()).toBe(200);
        await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();
      });
    });
  });
});

// From redirector-raw-302-api.spec.ts
test.describe('redirector-raw-302-api', () => {
  test.describe('Redirect Link', () => {
    test('@regression Raw redirect response contract (API-only guidance)', async ({ request }) => {
      await test.step("API-only guidance: using Playwright's request fixture, issue GET https://the-internet.herokuapp.com/redirect with max...", async () => {
        const rawResponse = await request.get('/redirect', { maxRedirects: 0 });

        // expect: Response status is 302.
        expect(rawResponse.status()).toBe(302);

        // expect: Header location is https://the-internet.herokuapp.com/status_codes.
        expect(rawResponse.headers()['location']).toBe(fullUrl('/status_codes'));

        // expect: Response body is empty and content-length is 0.
        expect(await rawResponse.text()).toBe('');
        expect(await rawResponse.body()).toHaveLength(0);
        expect(rawResponse.headers()['content-length']).toBe('0');
      });

      await test.step('API-only guidance: issue a second GET to the same URL with redirects followed.', async () => {
        const followedResponse = await request.get('/redirect');

        // expect: Final response status is 200.
        expect(followedResponse.status()).toBe(200);

        // expect: Final response URL is https://the-internet.herokuapp.com/status_codes.
        expect(followedResponse.url()).toBe(fullUrl('/status_codes'));

        // expect: Response body contains the Status Codes page content.
        const body = await followedResponse.text();
        expect(body).toContain('Status Codes');
        expect(body).toContain('HTTP status codes');
      });
    });
  });
});

// From redirector-status-code-pages.spec.ts
test.describe('redirector-status-code-pages', () => {
  test.describe('Redirect Link', () => {
    test('@regression Status-code detail pages return their named HTTP status', async ({
      page,
    }) => {
      const detailLinkExpectations = async (code: string) => {
        const heading = page.getByRole('heading', { name: 'Status Codes', level: 3 });
        const content = page.locator('#content');

        // expect: Heading 'Status Codes' is visible and body contains the status-code message.
        await expect(heading).toBeVisible();
        await expect(content).toContainText(`This page returned a ${code} status code.`);

        // expect: Each detail page contains one content link, text 'here' with href '/status_codes' (resolving to https://the-internet.herokuapp.com/status_codes).
        const links = page.locator('#content a');
        await expect(links).toHaveCount(1);
        await expect(links).toHaveText('here');
        await expect(links).toHaveAttribute('href', '/status_codes');
        expect(await links.evaluate((el) => (el as HTMLAnchorElement).href)).toBe(
          fullUrl('/status_codes'),
        );

        // expect: The detail page text includes 'For a definition and common list of HTTP status codes, go here'.
        await expect(content).toContainText(
          'For a definition and common list of HTTP status codes, go here',
        );
      };

      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes/200.', async () => {
        const response200 = await page.goto('/status_codes/200');

        // expect: Response status is 200.
        expect(response200?.status()).toBe(200);
        await detailLinkExpectations('200');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes/301.', async () => {
        const response301 = await page.goto('/status_codes/301');

        // expect: Response status is 301.
        expect(response301?.status()).toBe(301);
        await detailLinkExpectations('301');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes/404.', async () => {
        const response404 = await page.goto('/status_codes/404');

        // expect: Response status is 404.
        expect(response404?.status()).toBe(404);
        await detailLinkExpectations('404');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes/500.', async () => {
        const response500 = await page.goto('/status_codes/500');

        // expect: Response status is 500.
        expect(response500?.status()).toBe(500);
        await detailLinkExpectations('500');
      });

      await test.step("On each detail page, verify the 'here' link back to the Status Codes page.", async () => {
        await page.goto('/status_codes/200');
        await detailLinkExpectations('200');
      });
    });
  });
});

// From redirector-status-codes-content.spec.ts
test.describe('redirector-status-codes-content', () => {
  test.describe('Redirect Link', () => {
    test('@regression Destination Status Codes page content and links', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes (fresh load).', async () => {
        const response = await page.goto('/status_codes');

        // expect: Navigation response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Status Codes' is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: Paragraph text explains HTTP status codes and includes the standard codes 200, 301, 404, and 500.
        const paragraph = page.locator('#content p').first();
        const content = page.locator('#content');
        await expect(paragraph).toContainText('HTTP status codes are a standard set of numbers');
        await expect(content).toContainText('Some standard status codes you will run into include');
        for (const code of ['200', '301', '404', '500']) {
          await expect(content).toContainText(code);
        }
      });

      await test.step('Inspect the links inside #content.', async () => {
        const links = page.locator('#content a');

        // expect: Exactly five links are present inside #content.
        await expect(links).toHaveCount(5);

        // expect: The link 'here' has href http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml.
        const here = links.filter({ hasText: /^here$/ });
        await expect(here).toHaveCount(1);
        await expect(here).toHaveAttribute(
          'href',
          'http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml',
        );

        // expect: Links '200', '301', '404', and '500' have hrefs 'status_codes/200', 'status_codes/301', 'status_codes/404', and 'status_codes/500' respectively.
        for (const code of ['200', '301', '404', '500']) {
          const link = links.filter({ hasText: new RegExp(`^${code}$`) });
          await expect(link).toHaveCount(1);
          await expect(link).toHaveAttribute('href', `status_codes/${code}`);
        }
      });
    });
  });
});
