// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { statSync } from 'node:fs';
import path from 'node:path';

test.describe('File Downloader', () => {
  test('Download a 1 MB binary file (size boundary)', async ({
    page,
    tempDownloadDir: downloadDir,
  }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload an exact 1 MB binary file first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: '1Mb.dat',
      mimeType: 'application/octet-stream',
      buffer: Buffer.alloc(1048576, 0x61),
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

    await test.step('Click the link with text "1Mb.dat" and verify a download is initiated with the suggested file name "1Mb.dat".', async () => {
      const link = page.getByRole('link', { name: '1Mb.dat' });
      await expect(link).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('1Mb.dat');
    });

    await test.step('Save the download to a temporary directory and verify the saved file exists with exactly 1,048,576 bytes (1 MB).', async () => {
      const savedPath = path.join(downloadDir, '1Mb.dat');
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBe(1048576);
    });
  });
});
