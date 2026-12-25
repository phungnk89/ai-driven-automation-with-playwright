// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('Nonexistent download URL returns 404 (negative)', async ({ page, request }) => {
    const url = '/download/this-file-does-not-exist.txt';

    await test.step('Request the nonexistent download URL via the API and verify the response status is 404.', async () => {
      const response = await request.get(url);
      expect(response.status()).toBe(404);
    });

    await test.step('Navigate the browser to the same URL. Because the 404 response still carries', async () => {
      //    `content-disposition: attachment`, the browser treats it as a download attempt,
      //    so `page.goto` rejects with "Download is starting" and no page content loads.
      await expect(page.goto(url)).rejects.toThrow('Download is starting');
    });
  });
});
