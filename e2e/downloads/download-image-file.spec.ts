// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { statSync } from 'node:fs';
import path from 'node:path';

test.describe('File Downloader', () => {
  test('Download an image file', async ({ page, tempDownloadDir: downloadDir }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload a small PNG first via /upload.
    const onePixelPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1x8AAAAASUVORK5CYII=',
      'base64',
    );
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'meera.png',
      mimeType: 'image/png',
      buffer: onePixelPng,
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

    await test.step('Click the link with text "meera.png" and verify a download is initiated with the suggested file name "meera.png".', async () => {
      const link = page.getByRole('link', { name: 'meera.png' });
      await expect(link).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('meera.png');
    });

    await test.step('Save the download to a temporary directory and verify the saved file exists and is not empty.', async () => {
      const savedPath = path.join(downloadDir, 'meera.png');
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBeGreaterThan(0);
    });
  });
});
