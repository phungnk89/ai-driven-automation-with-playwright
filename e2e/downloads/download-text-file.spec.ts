// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { statSync } from 'node:fs';
import path from 'node:path';

const HELLO_TXT = 'Hello from the File Downloader test.\n';

test.describe('File Downloader', () => {
  test('Download a plain text file', async ({ page, tempDownloadDir: downloadDir }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload hello.txt first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'hello.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(HELLO_TXT),
    });
    const [uploadResponse] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    expect(uploadResponse.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

    let download: import('@playwright/test').Download;

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Click the link with text "hello.txt" and verify a download is initiated with the suggested file name "hello.txt".', async () => {
      const link = page.getByRole('link', { name: 'hello.txt' });
      await expect(link).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('hello.txt');
    });

    await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
      const savedPath = path.join(downloadDir, 'hello.txt');
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBeGreaterThan(0);
    });
  });
});
