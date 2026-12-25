// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Made in the browser', () => {
  test('Download a CSV made with a Blob', async ({ page }) => {
    // 1. Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Download a CSV made with a Blob' (#blob-download).
    await page.goto('/download_modern');
    const status = page.locator('#download-status');

    // expect: #download-status shows 'Nothing downloaded yet' before clicking.
    await expect(status).toHaveText('Nothing downloaded yet');

    // 2. Click #blob-download and await the download event.
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#blob-download').click();
    const download = await downloadPromise;

    // expect: A download event fires.
    expect(download).toBeTruthy();

    // expect: download.suggestedFilename() is 'report.csv'.
    expect(download.suggestedFilename()).toBe('report.csv');

    // 3. Save the download (download.path() or saveAs) and read the file bytes.
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const buffer = readFileSync(filePath!);

    // expect: The file exists and contains exactly 'name,count\napple,3\nbanana,5\n'.
    expect(buffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');

    // expect: The file size is 28 bytes.
    expect(buffer).toHaveLength(28);

    // expect: #download-status updates to exactly 'Saved report.csv (28 bytes, text/csv)'.
    await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');

    // expect: The page URL remains https://the-internet.herokuapp.com/download_modern (no navigation).
    await expect(page).toHaveURL('/download_modern');
  });
});
