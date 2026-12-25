// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

test.describe('Edge cases and error handling', () => {
  test('Nonexistent file returns 404 after authentication', async ({ openPage, apiClient }) => {
    await test.step('Using the request fixture with httpCredentials admin/admin, GET https://the-internet.herokuapp.com/download_secure/do...', async () => {
      {
        const api = await apiClient({ httpCredentials: httpAuth });
        const response = await api.get('/download_secure/does-not-exist.txt');

        // expect: The response status is 404.
        expect(response.status()).toBe(404);

        // expect: The Content-Disposition header is 'attachment; filename="does-not-exist.txt"'.
        expect(response.headers()['content-disposition']).toBe(
          'attachment; filename="does-not-exist.txt"',
        );

        // expect: The response body is empty (0 bytes).
        const body = await response.body();
        expect(body).toHaveLength(0);
      }
    });

    await test.step('Navigate to /download_secure with the same credentials.', async () => {
      {
        const { page } = await openPage({ httpCredentials: httpAuth });
        const response = await page.goto('/download_secure');

        // expect: The page still loads with status 200 and heading 'Secure File Downloader' visible; the missing-file request does not affect the listing.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(200);
        await expect(
          page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
        ).toBeVisible();
        expect(await page.locator('#content a').count()).toBeGreaterThan(0);
      }
    });
  });
});
