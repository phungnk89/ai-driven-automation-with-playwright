// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Slow resource request lifecycle', () => {
  test('Slow request completes after ~30 seconds with a 503 and leaves the page unchanged', async ({
    page,
  }) => {
    test.setTimeout(90000);

    let consoleErrors: string[];
    let pageErrors: string[];
    let slowResponsePromise: Promise<import('@playwright/test').Response>;
    let start: number;

    await test.step('Register a waitForResponse promise for URLs containing /slow_external with a 60 s timeout, plus console-error and pag...', async () => {
      consoleErrors = [];
      pageErrors = [];
      const slowResponses: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') {
          consoleErrors.push(message.text());
        }
      });
      page.on('pageerror', (error) => {
        pageErrors.push(error.message);
      });
      page.on('response', (response) => {
        if (response.url().includes('/slow_external')) {
          slowResponses.push(response.url());
        }
      });

      slowResponsePromise = page.waitForResponse(
        (response) => response.url().includes('/slow_external'),
        { timeout: 60000 },
      );
      start = Date.now();
      await page.goto('/slow', { waitUntil: 'domcontentloaded' });

      // expect: The page renders immediately with heading level 3 "Slow Resources" and the explanatory paragraph, while the slow request is still pending.
      await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
      await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);
      expect(slowResponses).toHaveLength(0);
    });

    await test.step('Await the /slow_external response.', async () => {
      const response = await slowResponsePromise;
      const elapsed = Date.now() - start;

      // expect: The response arrives after at least ~25 s (live-verified ~30.3–30.8 s).
      expect(elapsed).toBeGreaterThanOrEqual(25000);

      // expect: The response status is 503 (live-verified platform response; the body is a Heroku "Application Error" HTML page).
      expect(response.status()).toBe(503);

      // expect: The response content-type contains text/html.
      expect(response.headers()['content-type'] ?? '').toContain('text/html');
    });

    await test.step('After the response has completed, inspect the console and the page.', async () => {
      // expect: A Chromium console error message containing "Failed to load resource: the server responded with a status of 503" was recorded.
      await expect
        .poll(() =>
          consoleErrors.some((text) =>
            text.includes('Failed to load resource: the server responded with a status of 503'),
          ),
        )
        .toBe(true);

      // expect: No pageerror was emitted.
      expect(pageErrors).toEqual([]);

      // expect: URL is still https://the-internet.herokuapp.com/slow.
      await expect(page).toHaveURL('/slow');

      // expect: Heading level 3 "Slow Resources" is still visible and the explanatory paragraph text is unchanged.
      await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();
      await expect(page.locator('#content .example p')).toHaveText(EXPECTED_PARAGRAPH);

      // expect: #content still contains only the single .example block: no error text, result element, or list item was added after the response.
      const shape = await page.locator('#content').evaluate((content) => ({
        examples: content.querySelectorAll('.example').length,
        exampleChildren: Array.from(content.querySelectorAll('.example > *')).map(
          (el) => el.tagName,
        ),
        lists: content.querySelectorAll('ul, ol, li').length,
        alerts: content.querySelectorAll('[role="alert"], .error').length,
      }));
      expect(shape.examples).toBe(1);
      expect(shape.exampleChildren).toEqual(['H3', 'P']);
      expect(shape.lists).toBe(0);
      expect(shape.alerts).toBe(0);
      await expect(page.locator('#content')).not.toContainText('Application Error');
      await expect(page.locator('#content')).not.toContainText('503');
    });
  });
});
