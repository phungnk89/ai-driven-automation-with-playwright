// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Following status code links', () => {
  test('The 301 link returns HTTP 301 without redirecting', async ({ page }) => {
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
