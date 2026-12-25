// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('Boundary sizes: empty file and exactly 2 MB are accepted', async ({ page }) => {
    await test.step("Navigate to /upload and upload a 0-byte file named 'empty-file.txt'.", async () => {
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'empty-file.txt',
        mimeType: 'text/plain',
        buffer: Buffer.alloc(0),
      });
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);

      // expect: POST /upload returns HTTP 200.
      expect(response.status()).toBe(200);

      // expect: Heading 'File Uploaded!' and #uploaded-files 'empty-file.txt' are shown.
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
      await expect(page.locator('#uploaded-files')).toHaveText('empty-file.txt');
    });

    await test.step("Navigate to /upload and upload a file named 'exact-2mb.bin' whose buffer is exactly 2*1024*1024 bytes.", async () => {
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'exact-2mb.bin',
        mimeType: 'application/octet-stream',
        buffer: Buffer.alloc(2 * 1024 * 1024, 0x61),
      });
      const [response2] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);

      // expect: POST /upload returns HTTP 200.
      expect(response2.status()).toBe(200);

      // expect: Heading 'File Uploaded!' and #uploaded-files 'exact-2mb.bin' are shown.
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
      await expect(page.locator('#uploaded-files')).toHaveText('exact-2mb.bin');
    });
  });
});
