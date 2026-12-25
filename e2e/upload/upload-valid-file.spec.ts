// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('Upload a valid text file through the form', async ({ page }) => {
    await test.step("Prepare a temp file 'upload-test.txt' containing 'Hello from Playwright upload test' (or use a buffer with that name/...", async () => {
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: 'upload-test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Hello from Playwright upload test'),
      });

      // expect: #file-upload has one selected file (input value ends with 'upload-test.txt', shown as C:\fakepath\upload-test.txt).
      const value = page.locator('#file-upload');
      expect((await value.inputValue()).endsWith('upload-test.txt')).toBe(true);
      await expect(value).toHaveValue('C:\\fakepath\\upload-test.txt');
    });

    await test.step('Click #file-submit while capturing the POST /upload response.', async () => {
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);

      // expect: POST /upload returns HTTP 200.
      expect(response.status()).toBe(200);

      // expect: The page shows heading 'File Uploaded!'.
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      // expect: #uploaded-files contains exactly 'upload-test.txt'.
      await expect(page.locator('#uploaded-files')).toHaveText('upload-test.txt');

      // expect: URL pathname remains /upload and no upload form/dropzone is present on the result page.
      expect(new URL(page.url()).pathname).toBe('/upload');
      await expect(page.locator('#file-upload')).toHaveCount(0);
      await expect(page.locator('#drag-drop-upload')).toHaveCount(0);
    });
  });
});
