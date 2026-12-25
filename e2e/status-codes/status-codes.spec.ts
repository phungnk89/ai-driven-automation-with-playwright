// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From direct-navigation-and-reload.spec.ts
test.describe('direct-navigation-and-reload', () => {
  test.describe('Following status code links', () => {
    test('@regression Direct navigation and reload keep the matching HTTP status response', async ({
      page,
    }) => {
      await test.step('For each code in [200, 301, 404, 500], navigate directly to /status_codes/<code> with page.goto (no clicking).', async () => {
        for (const code of [200, 301, 404, 500]) {
          const response = await page.goto(`/status_codes/${code}`);

          // expect: response.status() equals the code in the URL (200, 301, 404, 500 respectively).
          expect(response?.status()).toBe(code);

          // expect: URL stays at /status_codes/<code> (no redirect, including for 301).
          await expect(page).toHaveURL(`/status_codes/${code}`);

          // expect: The page shows heading level 3 "Status Codes" and text "This page returned a <code> status code." for that code.
          await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
          await expect(page.locator('#content')).toContainText(
            `This page returned a ${code} status code.`,
          );

          // expect: The "here" link href is "/status_codes".
          await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
        }
      });

      await test.step('On /status_codes/500, call page.reload() and keep the response.', async () => {
        await page.goto('/status_codes/500');
        const reload500 = await page.reload();

        // expect: The reload response status is 500.
        expect(reload500?.status()).toBe(500);

        // expect: URL is still /status_codes/500 and the text "This page returned a 500 status code." is visible.
        await expect(page).toHaveURL('/status_codes/500');
        await expect(page.locator('#content')).toContainText(
          'This page returned a 500 status code.',
        );
      });

      await test.step('Navigate to /status_codes/301, then call page.reload() and keep the response.', async () => {
        await page.goto('/status_codes/301');
        const reload301 = await page.reload();

        // expect: The reload response status is 301.
        expect(reload301?.status()).toBe(301);

        // expect: URL is still /status_codes/301 and the text "This page returned a 301 status code." is visible.
        await expect(page).toHaveURL('/status_codes/301');
        await expect(page.locator('#content')).toContainText(
          'This page returned a 301 status code.',
        );
      });

      await test.step('On /status_codes/301, click the "here" link.', async () => {
        await page.locator('#content a').first().click();

        // expect: URL becomes /status_codes and the 4 status links are visible.
        await expect(page).toHaveURL('/status_codes');
        const links = page.locator('#content ul li a');
        await expect(links).toHaveCount(4);
        await expect(links).toHaveText(['200', '301', '404', '500']);
      });
    });
  });
});

// From follow-200-link.spec.ts
test.describe('follow-200-link', () => {
  test.describe('Following status code links', () => {
    test('@regression The 200 link returns HTTP 200 and shows the success message', async ({
      page,
    }) => {
      await test.step('Navigate to /status_codes.', async () => {
        await page.goto('/status_codes');

        // expect: Heading level 3 "Status Codes" and the 4-item status list are visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        await expect(page.locator('#content ul li')).toHaveCount(4);
        await expect(page.locator('#content ul li')).toHaveText(['200', '301', '404', '500']);
      });

      await test.step('Click the "200" link in #content ul while waiting for the navigation response for /status_codes/200.', async () => {
        const [response] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith('/status_codes/200')),
          page.locator('#content ul li a', { hasText: /^200$/ }).click(),
        ]);

        // expect: URL becomes https://the-internet.herokuapp.com/status_codes/200.
        await expect(page).toHaveURL('/status_codes/200');

        // expect: The navigation response status is 200.
        expect(response.status()).toBe(200);
      });

      await test.step('Inspect the resulting page.', async () => {
        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text (normalized whitespace) is "Status Codes This page returned a 200 status code.
        // For a definition and common list of HTTP status codes, go here".
        await expect(page.locator('#content')).toHaveText(
          'Status Codes This page returned a 200 status code. For a definition and common list of HTTP status codes, go here',
        );

        // expect: #content has exactly one link: text "here" with href="/status_codes".
        await expect(page.locator('#content a')).toHaveCount(1);
        await expect(page.locator('#content a').first()).toHaveText('here');
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
      });

      await test.step('Click the "here" link.', async () => {
        await page.locator('#content a').first().click();

        // expect: URL returns to https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading level 3 "Status Codes" is visible and the 4 status links ["200", "301", "404", "500"] are visible again.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        const links = page.locator('#content ul li a');
        await expect(links).toHaveCount(4);
        await expect(links).toHaveText(['200', '301', '404', '500']);
      });
    });
  });
});

// From follow-301-link.spec.ts
test.describe('follow-301-link', () => {
  test.describe('Following status code links', () => {
    test('@regression The 301 link returns HTTP 301 without redirecting', async ({ page }) => {
      let link301: import('@playwright/test').Locator;

      await test.step('Navigate to /status_codes.', async () => {
        await page.goto('/status_codes');

        // expect: The "301" link is visible with href="status_codes/301".
        link301 = page.locator('#content ul li a', { hasText: /^301$/ });
        await expect(link301).toBeVisible();
        await expect(link301).toHaveAttribute('href', 'status_codes/301');
      });

      await test.step('Click the "301" link while waiting for the navigation response.', async () => {
        const [response] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith('/status_codes/301')),
          link301.click(),
        ]);

        // expect: The navigation response status is 301.
        expect(response.status()).toBe(301);

        // expect: URL remains https://the-internet.herokuapp.com/status_codes/301 (the browser is not redirected elsewhere).
        await expect(page).toHaveURL('/status_codes/301');

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text is "Status Codes This page returned a 301 status code.
        // For a definition and common list of HTTP status codes, go here".
        await expect(page.locator('#content')).toHaveText(
          'Status Codes This page returned a 301 status code. For a definition and common list of HTTP status codes, go here',
        );

        // expect: #content has exactly one link: "here" with href="/status_codes".
        await expect(page.locator('#content a')).toHaveCount(1);
        await expect(page.locator('#content a').first()).toHaveText('here');
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
      });

      await test.step('API-only header check: request GET /status_codes/301 with { maxRedirects: 0 } via page.request.get.', async () => {
        const apiResponse = await page.request.get('/status_codes/301', {
          maxRedirects: 0,
        });

        // expect: The raw response status is 301.
        expect(apiResponse.status()).toBe(301);

        // expect: The response headers do not contain a location header.
        const headers = apiResponse.headers();
        expect(headers['location']).toBeUndefined();
      });

      await test.step('Click the "here" link.', async () => {
        await page.locator('#content a').first().click();

        // expect: URL returns to https://the-internet.herokuapp.com/status_codes and heading level 3 "Status Codes" is visible.
        await expect(page).toHaveURL('/status_codes');
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      });
    });
  });
});

// From follow-404-link.spec.ts
test.describe('follow-404-link', () => {
  test.describe('Following status code links', () => {
    test('@regression The 404 link returns HTTP 404 and shows the not-found message', async ({
      page,
    }) => {
      let link404: import('@playwright/test').Locator;

      await test.step('Navigate to /status_codes.', async () => {
        await page.goto('/status_codes');

        // expect: The "404" link is visible with href="status_codes/404".
        link404 = page.locator('#content ul li a', { hasText: /^404$/ });
        await expect(link404).toBeVisible();
        await expect(link404).toHaveAttribute('href', 'status_codes/404');
      });

      await test.step('Click the "404" link while waiting for the navigation response.', async () => {
        const [response] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith('/status_codes/404')),
          link404.click(),
        ]);

        // expect: The navigation response status is 404.
        expect(response.status()).toBe(404);

        // expect: URL becomes https://the-internet.herokuapp.com/status_codes/404.
        await expect(page).toHaveURL('/status_codes/404');
      });

      await test.step('Inspect the resulting page.', async () => {
        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text is "Status Codes This page returned a 404 status code.
        // For a definition and common list of HTTP status codes, go here".
        await expect(page.locator('#content')).toHaveText(
          'Status Codes This page returned a 404 status code. For a definition and common list of HTTP status codes, go here',
        );

        // expect: #content has exactly one link: "here" with href="/status_codes".
        await expect(page.locator('#content a')).toHaveCount(1);
        await expect(page.locator('#content a').first()).toHaveText('here');
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
      });

      await test.step('Click the "here" link.', async () => {
        await page.locator('#content a').first().click();

        // expect: URL returns to https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading level 3 "Status Codes" and the 4 status links are visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        const links = page.locator('#content ul li a');
        await expect(links).toHaveCount(4);
        await expect(links).toHaveText(['200', '301', '404', '500']);
      });
    });
  });
});

// From follow-500-link.spec.ts
test.describe('follow-500-link', () => {
  test.describe('Following status code links', () => {
    test('@regression The 500 link returns HTTP 500 and shows the server-error message', async ({
      page,
    }) => {
      let consoleErrors: string[];
      let link500: import('@playwright/test').Locator;

      await test.step('Navigate to /status_codes, registering a console listener before clicking.', async () => {
        consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
          }
        });
        await page.goto('/status_codes');

        // expect: The "500" link is visible with href="status_codes/500".
        link500 = page.locator('#content ul li a', { hasText: /^500$/ });
        await expect(link500).toBeVisible();
        await expect(link500).toHaveAttribute('href', 'status_codes/500');
      });

      await test.step('Click the "500" link while waiting for the navigation response.', async () => {
        const [response] = await Promise.all([
          page.waitForResponse((r) => r.url().endsWith('/status_codes/500')),
          link500.click(),
        ]);

        // expect: The navigation response status is 500.
        expect(response.status()).toBe(500);

        // expect: URL becomes https://the-internet.herokuapp.com/status_codes/500.
        await expect(page).toHaveURL('/status_codes/500');
      });

      await test.step('Inspect the resulting page and console.', async () => {
        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text is "Status Codes This page returned a 500 status code.
        // For a definition and common list of HTTP status codes, go here".
        await expect(page.locator('#content')).toHaveText(
          'Status Codes This page returned a 500 status code. For a definition and common list of HTTP status codes, go here',
        );

        // expect: #content has exactly one link: "here" with href="/status_codes".
        await expect(page.locator('#content a')).toHaveCount(1);
        await expect(page.locator('#content a').first()).toHaveText('here');
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');

        // expect: A Chromium console error containing "Failed to load resource: the server responded with a status of 500"
        // was recorded (ignore unrelated net::ERR_NAME_NOT_RESOLVED messages).
        await expect
          .poll(
            () =>
              consoleErrors.some((text) =>
                text.includes('Failed to load resource: the server responded with a status of 500'),
              ),
            { timeout: 5000 },
          )
          .toBe(true);
      });

      await test.step('Click the "here" link.', async () => {
        await page.locator('#content a').first().click();

        // expect: URL returns to https://the-internet.herokuapp.com/status_codes.
        await expect(page).toHaveURL('/status_codes');

        // expect: Heading level 3 "Status Codes" and the 4 status links are visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        const links = page.locator('#content ul li a');
        await expect(links).toHaveCount(4);
        await expect(links).toHaveText(['200', '301', '404', '500']);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Index page', () => {
    test('@regression Initial page state and status code links', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/status_codes (baseURL + /status_codes) and keep the main response.', async () => {
        const response = await page.goto('/status_codes');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Status Codes" is visible and is the only h3 on the page.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        await expect(page.locator('h3')).toHaveCount(1);

        // expect: The page has no h4 headings.
        await expect(page.locator('h4')).toHaveCount(0);
      });

      await test.step('Inspect the explanatory paragraphs and external link.', async () => {
        const paragraphs = page.locator('#content p');

        // expect: The paragraph mentioning "HTTP status codes are a standard set of numbers used to communicate from a web server to your browser" is visible.
        const introParagraph = paragraphs.first();
        await expect(introParagraph).toBeVisible();
        await expect(introParagraph).toContainText(
          'HTTP status codes are a standard set of numbers used to communicate from a web server to your browser',
        );

        // expect: The paragraph "Some standard status codes you will run into include but are not limited to:" is visible.
        await expect(
          page.getByText(
            'Some standard status codes you will run into include but are not limited to:',
          ),
        ).toBeVisible();

        // expect: The "here" link in the first paragraph has text "here" and href="http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml".
        const hereLink = introParagraph.getByRole('link');
        await expect(hereLink).toHaveText('here');
        await expect(hereLink).toHaveAttribute(
          'href',
          'http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml',
        );

        // expect: The external "here" link has no target attribute.
        expect(await hereLink.getAttribute('target')).toBeNull();
      });

      await test.step('Inspect the status code list.', async () => {
        const listItems = page.locator('#content ul li');

        // expect: #content ul li count is 4.
        await expect(listItems).toHaveCount(4);

        // expect: List item texts are exactly ["200", "301", "404", "500"] in order.
        await expect(listItems).toHaveText(['200', '301', '404', '500']);

        // expect: Link href attributes are exactly ["status_codes/200", "status_codes/301", "status_codes/404", "status_codes/500"].
        const links = page.locator('#content ul li a');
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          'status_codes/200',
          'status_codes/301',
          'status_codes/404',
          'status_codes/500',
        ]);

        // expect: Resolved link URLs are https://the-internet.herokuapp.com/status_codes/200, .../301, .../404 and .../500.
        expect(
          await links.evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).href)),
        ).toEqual([
          fullUrl('/status_codes/200'),
          fullUrl('/status_codes/301'),
          fullUrl('/status_codes/404'),
          fullUrl('/status_codes/500'),
        ]);
      });

      await test.step('Check the footer.', async () => {
        // expect: Links "Elemental Selenium" and "Sauce Labs" are visible.
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From non-numeric-code-path.spec.ts
test.describe('non-numeric-code-path', () => {
  test.describe('Unlisted and invalid codes', () => {
    test('@regression A non-numeric code path returns the platform error page', async ({
      page,
    }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate directly to https://the-internet.herokuapp.com/status_codes/abc and keep the response.', async () => {
        response = await page.goto('/status_codes/abc');

        // expect: The response status is 503 (live-verified platform-level Heroku "Application Error",
        // not the app's Status Codes page).
        expect(response?.status()).toBe(503);
      });

      await test.step('Inspect the response body/page.', async () => {
        // expect: The page/body text contains "Application Error".
        const responseBody = (await response!.text()) ?? '';
        expect(responseBody).toContain('Application Error');
        await expect(page).toHaveTitle('Application Error');
        const frameTexts = await Promise.all(
          page.frames().map((frame) => frame.locator('body').innerText()),
        );
        expect(frameTexts.join(' ')).toMatch(/Application Error/i);

        // expect: Heading level 3 "Status Codes" is not visible (count 0).
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toHaveCount(0);

        // expect: The body does not contain "This page returned a".
        for (const frame of page.frames()) {
          await expect(frame.locator('body')).not.toContainText('This page returned a');
        }

        // expect: No app navigation links (e.g. "here" to /status_codes) are present.
        await expect(page.locator('a[href="/status_codes"]')).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'here' })).toHaveCount(0);
      });
    });
  });
});

// From unlisted-numeric-codes.spec.ts
test.describe('unlisted-numeric-codes', () => {
  test.describe('Unlisted and invalid codes', () => {
    test('@regression Unlisted numeric codes are echoed in both response status and page text', async ({
      page,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/status_codes/418.', async () => {
        const response418 = await page.goto('/status_codes/418');

        // expect: The response status is 418.
        expect(response418?.status()).toBe(418);

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text contains "This page returned a 418 status code." and
        // "For a definition and common list of HTTP status codes, go here".
        await expect(page.locator('#content')).toContainText(
          'This page returned a 418 status code.',
        );
        await expect(page.locator('#content')).toContainText(
          'For a definition and common list of HTTP status codes, go here',
        );

        // expect: The "here" link has href="/status_codes".
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/status_codes/999.', async () => {
        const response999 = await page.goto('/status_codes/999');

        // expect: The response status is 999.
        expect(response999?.status()).toBe(999);

        // expect: Heading level 3 "Status Codes" is visible.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

        // expect: #content text contains "This page returned a 999 status code.".
        await expect(page.locator('#content')).toContainText(
          'This page returned a 999 status code.',
        );

        // expect: The "here" link has href="/status_codes" and clicking it returns to /status_codes.
        const hereLink = page.locator('#content a').first();
        await expect(hereLink).toHaveAttribute('href', '/status_codes');
        await hereLink.click();
        await expect(page).toHaveURL('/status_codes');
      });
    });
  });
});
