// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const FILES = [
  { name: 'hello.txt', mimeType: 'text/plain', body: 'Hello from the File Downloader test.\n' },
  { name: 'sample.pdf', mimeType: 'application/pdf', body: '%PDF-1.4\n%%EOF\n' },
  { name: 'sample.csv', mimeType: 'text/csv', body: 'name,value\nalpha,1\nbeta,2\n' },
];

test.describe('File Downloader', () => {
  test('Multiple sequential downloads of different files', async ({ page }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload the three files first via /upload.
    for (const file of FILES) {
      await page.goto('/upload');
      await page.locator('#file-upload').setInputFiles({
        name: file.name,
        mimeType: file.mimeType,
        buffer: Buffer.from(file.body),
      });
      const [uploadResponse] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);
      expect(uploadResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
    }

    let helloLink: import('@playwright/test').Locator;
    let downloadPromise: Promise<import('@playwright/test').Download>;
    let download: import('@playwright/test').Download;
    let pdfLink: import('@playwright/test').Locator;
    let csvLink: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Click the link with text "hello.txt" and verify a download is initiated and completes with the suggested file name "h...', async () => {
      helloLink = page.getByRole('link', { name: 'hello.txt' });
      await expect(helloLink).toBeVisible();
      downloadPromise = page.waitForEvent('download');
      await helloLink.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('hello.txt');
    });

    await test.step('Click the link with text "sample.pdf" and verify a second download is initiated and completes with the suggested file...', async () => {
      pdfLink = page.getByRole('link', { name: 'sample.pdf' });
      await expect(pdfLink).toBeVisible();
      downloadPromise = page.waitForEvent('download');
      await pdfLink.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('sample.pdf');
    });

    await test.step('Click the link with text "sample.csv" and verify a third download is initiated and completes with the suggested file...', async () => {
      csvLink = page.getByRole('link', { name: 'sample.csv' });
      await expect(csvLink).toBeVisible();
      downloadPromise = page.waitForEvent('download');
      await csvLink.click();
      download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('sample.csv');
    });

    await test.step('Inspect the page after all downloads and verify it is still on the download page with the "File Downloader" heading v...', async () => {
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      await expect(helloLink).toBeVisible();
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
    });
  });
});
