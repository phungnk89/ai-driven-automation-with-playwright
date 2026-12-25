// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Initial page render despite the onload error', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));

      await test.step('Create a fresh page, attach a `pageerror` listener before navigation, and navigate to https://the-internet.herokuapp....', async () => {
        const response = await page.goto('/javascript_error');

        // expect: The main navigation response status is 200.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);

        // expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
        expect(page.url()).toBe(fullUrl('/javascript_error'));

        // expect: Document title is 'Page with JavaScript errors on load' (not 'The Internet').
        await expect(page).toHaveTitle('Page with JavaScript errors on load');
        await expect(page).not.toHaveTitle('The Internet');
      });

      await test.step('Inspect the rendered content.', async () => {
        const paragraphs = page.locator('p');

        // expect: Exactly one paragraph (`p`) exists and is visible.
        await expect(paragraphs).toHaveCount(1);
        await expect(paragraphs).toBeVisible();

        // expect: Its text is 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.'.
        await expect(paragraphs).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );

        // expect: The paragraph's bounding box is non-empty and within the viewport (observed x=8, y=16, width=1264, height=21 at 1280x720).
        const box = await paragraphs.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width).toBeGreaterThan(0);
        expect(box!.height).toBeGreaterThan(0);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
        expect(box!.y + box!.height).toBeLessThanOrEqual(720);

        // expect: No headings (h1–h4), no links and no images exist on the page.
        await expect(page.locator('h1, h2, h3, h4')).toHaveCount(0);
        await expect(page.locator('a')).toHaveCount(0);
        await expect(page.locator('img')).toHaveCount(0);

        // expect: The body has attribute `onload="loadError()"`.
        await expect(page.locator('body')).toHaveAttribute('onload', 'loadError()');
      });

      await test.step('Check load completion.', async () => {
        // expect: `document.readyState` is 'complete'.
        expect(await page.evaluate(() => document.readyState)).toBe('complete');

        // expect: One uncaught error has been captured by the `pageerror` listener (the page still rendered normally).
        await expect.poll(() => errors.length).toBe(1);
        expect(errors).toHaveLength(1);
      });
    });
  });
});

// From manual-loaderror.spec.ts
test.describe('manual-loaderror', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Manually calling loadError() throws the same TypeError', async ({ page }) => {
      let errors: Error[];

      await test.step('Navigate to /javascript_error with a `pageerror` listener and wait for the initial pageerror (count 1).', async () => {
        errors = [];
        page.on('pageerror', (error) => errors.push(error));
        await page.goto('/javascript_error');
        await expect.poll(() => errors.length).toBe(1);

        // expect: `typeof loadError` is 'function' (the inline function is defined globally).
        expect(
          await page.evaluate(
            () => typeof (window as unknown as Record<string, unknown>).loadError,
          ),
        ).toBe('function');
      });

      await test.step("Call `loadError()` inside `page.evaluate` wrapped in try/catch and return `e.name + ': ' + e.message`.", async () => {
        const manualError = await page.evaluate(() => {
          try {
            (window as unknown as { loadError: () => void }).loadError();
            return 'no error';
          } catch (e) {
            const error = e as Error;
            return error.name + ': ' + error.message;
          }
        });

        // expect: The returned string is "TypeError: Cannot read properties of undefined (reading 'xyz')".
        expect(manualError).toBe("TypeError: Cannot read properties of undefined (reading 'xyz')");

        // expect: Only the original load-time pageerror was reported to the listener (the caught call inside evaluate does not add an uncaught pageerror; count stays 1).
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror/console error
        await page.waitForTimeout(100);
        expect(errors).toHaveLength(1);

        // expect: The paragraph remains visible and unchanged.
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );
      });
    });
  });
});

// From navigation-from-home.spec.ts
test.describe('navigation-from-home', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Navigating from the home page still triggers the error and renders the page', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/ (home page) on a fresh page, before attaching the JavaScript-error tr...', async () => {
        await page.goto('/');

        // expect: Heading level 1 'Welcome to the-internet' is visible.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();

        // expect: Heading level 2 'Available Examples' is visible.
        await expect(
          page.getByRole('heading', { level: 2, name: 'Available Examples' }),
        ).toBeVisible();
      });

      await test.step('Attach a `pageerror` listener, then navigate to https://the-internet.herokuapp.com/javascript_error using `page.goto`...', async () => {
        const errors: Error[] = [];
        page.on('pageerror', (error) => errors.push(error));
        const response = await page.goto('/javascript_error');
        expect(response).not.toBeNull();
        await expect.poll(() => errors.length).toBe(1);

        // expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
        expect(page.url()).toBe(fullUrl('/javascript_error'));

        // expect: Exactly one pageerror is captured after navigation, with message "Cannot read properties of undefined (reading 'xyz')".
        expect(errors).toHaveLength(1);
        expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

        // expect: Document title is 'Page with JavaScript errors on load'.
        await expect(page).toHaveTitle('Page with JavaScript errors on load');

        // expect: The paragraph 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.' is visible.
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );

        // expect: The home page's headings are no longer present.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toHaveCount(0);
        await expect(
          page.getByRole('heading', { level: 2, name: 'Available Examples' }),
        ).toHaveCount(0);
      });
    });
  });
});

// From page-remains-functional.spec.ts
test.describe('page-remains-functional', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Page remains functional after the uncaught error', async ({ page }) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));

      await test.step('Navigate to /javascript_error with a `pageerror` listener attached and wait briefly for the load handler to run.', async () => {
        await page.goto('/javascript_error');
        await expect.poll(() => errors.length).toBe(1);
        await expect.poll(() => page.evaluate(() => document.readyState)).toBe('complete');

        // expect: One pageerror has been captured and `document.readyState` is 'complete'.
        expect(errors).toHaveLength(1);
      });

      await test.step('Evaluate expressions in the page (`page.evaluate`).', async () => {
        // expect: `2 + 2` returns 4 (script execution is still available after the error).
        expect(await page.evaluate(() => 2 + 2)).toBe(4);

        // expect: `typeof document.propertyThatDoesNotExist` returns 'undefined'.
        expect(
          await page.evaluate(
            () => typeof (document as unknown as Record<string, unknown>).propertyThatDoesNotExist,
          ),
        ).toBe('undefined');

        // expect: `document.title` returns 'Page with JavaScript errors on load'.
        expect(await page.evaluate(() => document.title)).toBe(
          'Page with JavaScript errors on load',
        );
      });

      await test.step('Re-check the visible paragraph.', async () => {
        // expect: The paragraph text is unchanged and visible.
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );

        // expect: No dialog, alert overlay or injected error message is present (body innerText contains only the paragraph sentence).
        expect(await page.evaluate(() => document.body.innerText.trim())).toBe(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );
        await expect(page.locator('[role="dialog"], [role="alert"], dialog')).toHaveCount(0);
      });
    });
  });
});

// From pageerror-details.spec.ts
test.describe('pageerror-details', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Uncaught TypeError is raised on load with the expected details', async ({
      page,
    }) => {
      let errors: Error[];
      let consoleErrors: string[];

      await test.step('Create a fresh page and attach both `pageerror` (collecting error objects) and `console` (collecting messages of type...', async () => {
        errors = [];
        consoleErrors = [];
        page.on('pageerror', (error) => errors.push(error));
        page.on('console', (message) => {
          if (message.type() === 'error') consoleErrors.push(message.text());
        });
      });

      await test.step('Navigate to /javascript_error and wait until the `pageerror` array has one entry.', async () => {
        await page.goto('/javascript_error');
        await expect.poll(() => errors.length).toBe(1);

        // expect: Exactly one `pageerror` is captured on initial load.
        expect(errors).toHaveLength(1);

        // expect: `error.name` is 'TypeError'.
        expect(errors[0].name).toBe('TypeError');

        // expect: `error.message` is "Cannot read properties of undefined (reading 'xyz')".
        expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

        // expect: `error.stack` contains 'loadError' and the URL '/javascript_error'.
        expect(errors[0].stack).toContain('loadError');
        expect(errors[0].stack).toContain('/javascript_error');

        // expect: `error.stack` also references 'onload' (the body onload handler).
        expect(errors[0].stack).toContain('onload');

        // expect: The console-error collection is empty (in live Chromium the failure is delivered via pageerror, not console).
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror/console error
        await page.waitForTimeout(200);
        expect(consoleErrors).toEqual([]);
      });

      await test.step('Verify the visible page is unaffected.', async () => {
        // expect: The paragraph is still visible with its full text and the title is still 'Page with JavaScript errors on load'.
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );
        await expect(page).toHaveTitle('Page with JavaScript errors on load');
      });
    });
  });
});

// From reload-repeats-error.spec.ts
test.describe('reload-repeats-error', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression Reload raises the error again and still renders the paragraph', async ({
      page,
    }) => {
      let errors: Error[];

      await test.step('Attach a `pageerror` listener to a fresh page and navigate to /javascript_error.', async () => {
        errors = [];
        page.on('pageerror', (error) => errors.push(error));
        await page.goto('/javascript_error');
        await expect.poll(() => errors.length).toBe(1);

        // expect: One pageerror is captured with message "Cannot read properties of undefined (reading 'xyz')".
        expect(errors).toHaveLength(1);
        expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

        // expect: The paragraph is visible with its full text.
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );
      });

      await test.step('Reload the page (`page.reload()`).', async () => {
        const reloadResponse = await page.reload();
        await expect.poll(() => errors.length).toBe(2);

        // expect: The main response status is 200.
        expect(reloadResponse).not.toBeNull();
        expect(reloadResponse!.status()).toBe(200);

        // expect: A second pageerror is captured with the same TypeError message (each load triggers the error again).
        expect(errors).toHaveLength(2);
        expect(errors[1].name).toBe('TypeError');
        expect(errors[1].message).toBe("Cannot read properties of undefined (reading 'xyz')");

        // expect: Document title is still 'Page with JavaScript errors on load' and the paragraph is still visible with the full text.
        await expect(page).toHaveTitle('Page with JavaScript errors on load');
        await expect(page.locator('p')).toBeVisible();
        await expect(page.locator('p')).toHaveText(
          'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
        );
      });
    });
  });
});

// From response-and-structure.spec.ts
test.describe('response-and-structure', () => {
  test.describe('JavaScript error page behavior', () => {
    test('@regression HTTP response and minimal document structure', async ({ page }) => {
      let body: string;

      await test.step('Navigate to /javascript_error, capturing the main response and network responses/requests.', async () => {
        const responseInfo: { url: string; status: number }[] = [];
        page.on('response', (response) => {
          responseInfo.push({ url: response.url(), status: response.status() });
        });
        const response = await page.goto('/javascript_error');
        expect(response).not.toBeNull();

        // expect: Main response status is 200 and content-type header is 'text/html;charset=utf-8'.
        expect(response!.status()).toBe(200);
        expect(response!.headers()['content-type']).toContain('text/html;charset=utf-8');

        // expect: Response body length is about 476 characters and contains 'This page has a JavaScript error in the onload event.' and '<title>Page with JavaScript errors on load</title>'.
        body = await response!.text();
        expect(body.length).toBeGreaterThanOrEqual(450);
        expect(body.length).toBeLessThanOrEqual(520);
        expect(body).toContain('This page has a JavaScript error in the onload event.');
        expect(body).toContain('<title>Page with JavaScript errors on load</title>');

        // expect: The stylesheet '/css/sauce.css' is loaded with status 200 and a font resource under '/fonts/' also returns 200.
        await expect
          .poll(() => responseInfo.some((r) => r.url.includes('/css/sauce.css')))
          .toBe(true);
        await expect.poll(() => responseInfo.some((r) => r.url.includes('/fonts/'))).toBe(true);
        const cssResponse = responseInfo.find((r) => r.url.includes('/css/sauce.css'));
        const fontResponse = responseInfo.find((r) => r.url.includes('/fonts/'));
        expect(cssResponse).toBeDefined();
        expect(cssResponse!.status).toBe(200);
        expect(fontResponse).toBeDefined();
        expect(fontResponse!.status).toBe(200);
      });

      await test.step('Inspect the DOM structure of the loaded document.', async () => {
        // expect: `#content`, `#flash-messages`, `.example`, `#page-footer` and `.skip-link` do not exist (count 0).
        for (const selector of [
          '#content',
          '#flash-messages',
          '.example',
          '#page-footer',
          '.skip-link',
        ]) {
          await expect(page.locator(selector)).toHaveCount(0);
        }

        // expect: There are 0 links (`a`), 0 headings (`h1, h2, h3, h4`) and 1 paragraph.
        await expect(page.locator('a')).toHaveCount(0);
        await expect(page.locator('h1, h2, h3, h4')).toHaveCount(0);
        await expect(page.locator('p')).toHaveCount(1);

        // expect: `page.title()` is not 'The Internet' and is not empty.
        const title = await page.title();
        expect(title).not.toBe('The Internet');
        expect(title).not.toBe('');
        expect(title).toBe('Page with JavaScript errors on load');

        // expect: The document contains exactly one `<head>` and one `<body>` after browser normalization, and the body has only the single paragraph as element content.
        const structure = await page.evaluate(() => ({
          heads: document.querySelectorAll('head').length,
          bodies: document.querySelectorAll('body').length,
          bodyChildren: Array.from(document.body.children).map((el) => el.tagName),
        }));
        expect(structure.heads).toBe(1);
        expect(structure.bodies).toBe(1);
        expect(structure.bodyChildren).toEqual(['P']);
      });
    });
  });
});
