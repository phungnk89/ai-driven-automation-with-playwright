// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and error handling', () => {
  test('Direct file URLs also require authentication', async ({ openPage, request }) => {
    await test.step('In a fresh browser context without httpCredentials, navigate directly to https://the-internet.herokuapp.com/download_...', async () => {
      {
        const { page } = await openPage();
        const response = await page.goto('/download_secure/sample.txt');

        // expect: The response status is 401.
        expect(response).not.toBeNull();
        expect(response!.status()).toBe(401);

        // expect: The page shows 'Not authorized' and does NOT show the file content.
        const bodyText = (await page.locator('body').innerText()).trim();
        expect(bodyText).toBe('Not authorized');
      }
    });

    await test.step('With the request fixture without credentials, GET /download_secure/sample.txt and /download_secure/sample.pdf.', async () => {
      const txtResponse = await request.get('/download_secure/sample.txt');
      const pdfResponse = await request.get('/download_secure/sample.pdf');

      // expect: Both responses have status 401 and body 'Not authorized\n' (15 bytes).
      for (const response of [txtResponse, pdfResponse]) {
        expect(response.status()).toBe(401);
        const body = await response.body();
        expect(body).toHaveLength(15);
        expect(body.toString('utf8')).toBe('Not authorized\n');

        // expect: Neither response has a Content-Disposition header or file payload.
        expect(response.headers()['content-disposition']).toBeUndefined();
      }
    });
  });
});
