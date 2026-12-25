// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuthWrong } from '../../data/users';

test.describe('Authentication', () => {
  test('Wrong credentials are rejected', async ({ openPage, apiClient }) => {
    await test.step("Create a browser context with httpCredentials { username: 'admin', password: 'wrong' } and navigate to /download_secure.", async () => {
      {
        const { page } = await openPage({ httpCredentials: httpAuthWrong });
        const response = await page.goto('/download_secure');

        // expect: The response status is 401.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(401);

        // expect: The page body shows 'Not authorized'; heading 'Secure File Downloader' is not visible and no file links are present.
        await expect(page.locator('body')).toContainText('Not authorized');
        await expect(page.getByRole('heading', { name: 'Secure File Downloader' })).toHaveCount(0);
        await expect(page.locator('#content a')).toHaveCount(0);
      }
    });

    await test.step('Using the request fixture with the same wrong credentials, GET /download_secure/sample.txt.', async () => {
      {
        const api = await apiClient({ httpCredentials: httpAuthWrong });
        const apiResponse = await api.get('/download_secure/sample.txt');

        // expect: The response status is 401 and the body is 'Not authorized\n' (the file content is not leaked).
        expect(apiResponse.status()).toBe(401);
        const body = await apiResponse.body();
        expect(body).toHaveLength(15);
        expect(body.toString('utf8')).toBe('Not authorized\n');
      }
    });
  });
});
