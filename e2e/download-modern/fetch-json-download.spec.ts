// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Made in the browser', () => {
  test('Fetch JSON then save it', async ({ page }) => {
    // 1. Navigate to /download_modern and register page.waitForEvent('download') before clicking 'Fetch JSON, then save it' (#fetch-download).
    await page.goto('/download_modern');
    const status = page.locator('#download-status');

    // expect: #download-status shows 'Nothing downloaded yet'.
    await expect(status).toHaveText('Nothing downloaded yet');

    // 2. Click #fetch-download and await the download event (it fires after the fetch of /download_modern/file/report.json completes).
    const requestPromise = page.waitForRequest((req) =>
      req.url().endsWith('/download_modern/file/report.json'),
    );
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#fetch-download').click();
    const download = await downloadPromise;
    const request = await requestPromise;

    // expect: A download event fires.
    expect(download).toBeTruthy();

    // expect: download.suggestedFilename() is 'report.json' (derived from the response Content-Disposition filename="report.json").
    expect(download.suggestedFilename()).toBe('report.json');

    // 3. Save the download and read the file bytes; also assert the network request to /download_modern/file/report.json was made.
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const buffer = readFileSync(filePath!);
    expect(request.url()).toContain('/download_modern/file/report.json');

    // expect: The saved file is 28 bytes.
    expect(buffer).toHaveLength(28);

    // expect: The file content parses as JSON equal to {"fruit":"apple","count":3}.
    expect(JSON.parse(buffer.toString('utf8'))).toEqual({ fruit: 'apple', count: 3 });

    // expect: #download-status updates to exactly 'Saved report.json (28 bytes, application/json)'.
    await expect(status).toHaveText('Saved report.json (28 bytes, application/json)');

    // expect: The page URL is still /download_modern.
    await expect(page).toHaveURL('/download_modern');
  });
});
