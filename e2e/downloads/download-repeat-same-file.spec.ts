// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const HELLO_TXT = 'Hello from the File Downloader test.\n';

test.describe('File Downloader', () => {
  test('Repeated downloads of the same file are consistent', async ({
    page,
    tempDownloadDir: downloadDir,
  }) => {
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

    // 1. Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.
    await page.goto('/download');
    await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();

    // 2. Click the link with text "hello.txt" and verify a download is initiated and completes with the suggested file name "hello.txt".
    const link = page.getByRole('link', { name: 'hello.txt' });
    await expect(link).toBeVisible();
    let downloadPromise = page.waitForEvent('download');
    await link.click();
    const firstDownload = await downloadPromise;
    expect(firstDownload.suggestedFilename()).toBe('hello.txt');

    // 3. Click the link with text "hello.txt" again and verify a second download is initiated and completes with the suggested file name "hello.txt".
    downloadPromise = page.waitForEvent('download');
    await link.click();
    const secondDownload = await downloadPromise;
    expect(secondDownload.suggestedFilename()).toBe('hello.txt');

    // 4. Save both downloads and verify they have identical content (same size and bytes).
    const firstPath = path.join(downloadDir, 'hello-first.txt');
    const secondPath = path.join(downloadDir, 'hello-second.txt');
    await firstDownload.saveAs(firstPath);
    await secondDownload.saveAs(secondPath);
    expect(readFileSync(firstPath)).toEqual(readFileSync(secondPath));
  });
});
