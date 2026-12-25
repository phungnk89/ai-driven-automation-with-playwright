// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const SAMPLE_JSON = JSON.stringify({ name: 'sample', ok: true, items: [1, 2, 3] });

test.describe('File Downloader', () => {
  test('Download a structured data file (JSON)', async ({ page, tempDownloadDir: downloadDir }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload a valid JSON file first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'sample.json',
      mimeType: 'application/json',
      buffer: Buffer.from(SAMPLE_JSON),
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

    await test.step('Click the link with text "sample.json" and verify a download is initiated with the suggested file name "sample.json".', async () => {
      const link = page.getByRole('link', { name: 'sample.json' });
      await expect(link).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('sample.json');
    });

    await test.step('Save the download to a temporary directory and verify the saved file exists, is not empty, and its content parses as...', async () => {
      const savedPath = path.join(downloadDir, 'sample.json');
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBeGreaterThan(0);
      const content = readFileSync(savedPath, 'utf-8');
      expect(() => JSON.parse(content)).not.toThrow();
    });
  });
});
