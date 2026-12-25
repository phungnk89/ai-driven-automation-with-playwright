// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unlisted and invalid codes', () => {
  test('A non-numeric code path returns the platform error page', async ({ page }) => {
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
