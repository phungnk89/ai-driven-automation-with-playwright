// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Following status code links', () => {
  test('The 200 link returns HTTP 200 and shows the success message', async ({ page }) => {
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
