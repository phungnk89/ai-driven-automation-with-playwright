// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Following status code links', () => {
  test('The 500 link returns HTTP 500 and shows the server-error message', async ({ page }) => {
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
