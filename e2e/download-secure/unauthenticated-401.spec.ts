// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Authentication', () => {
  test('Unauthenticated access is rejected with 401 and a Basic challenge', async ({
    openPage,
    request,
  }) => {
    await test.step('In a fresh browser context without httpCredentials, navigate to https://the-internet.herokuapp.com/download_secure.', async () => {
      {
        const { page } = await openPage();
        const response = await page.goto('/download_secure');

        // expect: page.goto resolves (no hang on the authentication prompt) with HTTP response status 401.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(401);

        // expect: The page body shows 'Not authorized' and the heading 'Secure File Downloader' is NOT present.
        await expect(page.locator('body')).toContainText('Not authorized');
        await expect(page.getByRole('heading', { name: 'Secure File Downloader' })).toHaveCount(0);

        // expect: No file links are visible.
        await expect(page.locator('#content a')).toHaveCount(0);
      }
    });

    await test.step('Using the Playwright request fixture without credentials, GET https://the-internet.herokuapp.com/download_secure.', async () => {
      const apiResponse = await request.get('/download_secure');

      // expect: The response status is 401.
      expect(apiResponse.status()).toBe(401);

      // expect: The WWW-Authenticate response header is exactly 'Basic realm="Restricted Area"'.
      expect(apiResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

      // expect: The response body is 'Not authorized\n' (15 bytes).
      const body = await apiResponse.body();
      expect(body).toHaveLength(15);
      expect(body.toString('utf8')).toBe('Not authorized\n');
    });
  });
});
