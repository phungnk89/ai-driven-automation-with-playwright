// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { statSync } from 'node:fs';
import path from 'node:path';

const LONG_FILE_NAME =
  'dummy_test_file_genl_PMOLGeneralNelson_TestFile_new_txt_45031009_GENNEL04_20250617015141173_39873245_20250617015423052.xml';

test.describe('File Downloader', () => {
  test('Download a file with a very long file name (name boundary)', async ({
    page,
    tempDownloadDir: downloadDir,
  }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload the long-named file first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: LONG_FILE_NAME,
      mimeType: 'application/xml',
      buffer: Buffer.from('<root><item>long filename</item></root>'),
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

    // 2. Click the link with text "dummy_test_file_genl_PMOLGeneralNelson_TestFile_new_txt_45031009_GENNEL04_20250617015141173_39873245_20250617015423052.xml" and verify a download is initiated with the suggested file name exactly matching the link text.
    const link = page.getByRole('link', { name: LONG_FILE_NAME });
    await expect(link).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await link.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(LONG_FILE_NAME);

    // 3. Save the download to a temporary directory and verify the saved file exists and is not empty.
    const savedPath = path.join(downloadDir, LONG_FILE_NAME);
    await download.saveAs(savedPath);
    expect(statSync(savedPath).size).toBeGreaterThan(0);
  });
});
