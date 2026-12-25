// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Following status code links', () => {
  test('The 404 link returns HTTP 404 and shows the not-found message', async ({ page }) => {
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
