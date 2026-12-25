// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { type Page } from '@playwright/test';

async function upload(page: Page, name: string, content = 'sample content') {
  await page.goto('/upload');
  await page.locator('#file-upload').setInputFiles({
    name,
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(content),
  });
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
    ),
    page.locator('#file-submit').click(),
  ]);
  return response;
}

test.describe('File upload behavior', () => {
  test('Blocked extensions are rejected case-insensitively', async ({ page }) => {
    await test.step("Navigate to /upload and submit a file named 'malware.EXE'.", async () => {
      const response = await upload(page, 'malware.EXE');

      // expect: POST /upload returns HTTP 422.
      expect(response.status()).toBe(422);

      // expect: Heading 'File type not allowed' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'File type not allowed' }),
      ).toBeVisible();

      // expect: #upload-error reads '.exe files can't be uploaded.' (extension lowercased).
      await expect(page.locator('#upload-error')).toHaveText(".exe files can't be uploaded.");

      // expect: 'Back to the File Uploader' link to /upload is visible.
      const back = page.getByRole('link', { name: 'Back to the File Uploader' });
      await expect(back).toBeVisible();
      await expect(back).toHaveAttribute('href', '/upload');
    });

    await test.step("Navigate to /upload and submit a file named 'script.js', then another named 'foo.js.txt'.", async () => {
      const scriptResponse = await upload(page, 'script.js', 'alert(1)');

      // expect: 'script.js' returns HTTP 422 with heading 'File type not allowed' and #upload-error '.js files can't be uploaded.'.
      expect(scriptResponse.status()).toBe(422);
      await expect(
        page.getByRole('heading', { level: 3, name: 'File type not allowed' }),
      ).toBeVisible();
      await expect(page.locator('#upload-error')).toHaveText(".js files can't be uploaded.");

      const txtResponse = await upload(page, 'foo.js.txt', 'plain text');

      // expect: 'foo.js.txt' is allowed: HTTP 200 with heading 'File Uploaded!' and #uploaded-files 'foo.js.txt'.
      expect(txtResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
      await expect(page.locator('#uploaded-files')).toHaveText('foo.js.txt');
    });
  });
});
