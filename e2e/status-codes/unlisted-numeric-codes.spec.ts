// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unlisted and invalid codes', () => {
  test('Unlisted numeric codes are echoed in both response status and page text', async ({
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
      await expect(page.locator('#content')).toContainText('This page returned a 418 status code.');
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
      await expect(page.locator('#content')).toContainText('This page returned a 999 status code.');

      // expect: The "here" link has href="/status_codes" and clicking it returns to /status_codes.
      const hereLink = page.locator('#content a').first();
      await expect(hereLink).toHaveAttribute('href', '/status_codes');
      await hereLink.click();
      await expect(page).toHaveURL('/status_codes');
    });
  });
});
