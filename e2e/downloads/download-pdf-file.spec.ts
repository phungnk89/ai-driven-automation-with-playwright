// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { statSync } from 'node:fs';
import path from 'node:path';

const SAMPLE_PDF =
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';

test.describe('File Downloader', () => {
  test('Download a PDF file', async ({ page, tempDownloadDir: downloadDir }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload a PDF first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'sample.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(SAMPLE_PDF),
    });
    const [uploadResponse] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    expect(uploadResponse.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

    let requestPromise: Promise<import('@playwright/test').Request>;
    let download: import('@playwright/test').Download;

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Click the link with text "sample.pdf" and verify a download is initiated with the suggested file name "sample.pdf".', async () => {
      const link = page.getByRole('link', { name: 'sample.pdf' });
      await expect(link).toBeVisible();
      requestPromise = page.waitForRequest((req) => req.url().includes('/download/sample.pdf'));
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('sample.pdf');
    });

    await test.step('Save the download to a temporary directory and verify the saved file exists, is not empty, and the response content t...', async () => {
      const savedPath = path.join(downloadDir, 'sample.pdf');
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBeGreaterThan(0);
      const request = await requestPromise;
      const response = await request.response();
      expect(response).not.toBeNull();
      expect(response!.headers()['content-type'].startsWith('application/pdf')).toBe(true);
    });
  });
});
