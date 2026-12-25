// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Made in the browser', () => {
  test('Download from a data URL', async ({ page }) => {
    // 1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the link 'Download from a data URL' (#data-url-download).
    await page.goto('/download_modern');
    const link = page.locator('#data-url-download');
    const status = page.locator('#download-status');

    // expect: The link is visible with href starting 'data:text/plain;charset=utf-8' and download attribute 'hello.txt'.
    await expect(link).toBeVisible();
    const href = await link.getAttribute('href');
    expect(href).not.toBeNull();
    expect(href!.startsWith('data:text/plain;charset=utf-8')).toBe(true);
    await expect(link).toHaveAttribute('download', 'hello.txt');

    // expect: #download-status shows 'Nothing downloaded yet'.
    await expect(status).toHaveText('Nothing downloaded yet');

    // 2. Click #data-url-download and await the download event.
    const downloadPromise = page.waitForEvent('download');
    await link.click();
    const download = await downloadPromise;

    // expect: A download event fires.
    expect(download).toBeTruthy();

    // expect: download.suggestedFilename() is 'hello.txt'.
    expect(download.suggestedFilename()).toBe('hello.txt');

    // 3. Save the download, read its bytes and inspect the status text.
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const buffer = readFileSync(filePath!);

    // expect: The saved file content is exactly 'Hello from a data URL\n' (22 bytes).
    expect(buffer.toString('utf8')).toBe('Hello from a data URL\n');
    expect(buffer).toHaveLength(22);

    // expect: #download-status updates to exactly 'Saved hello.txt from a data URL'.
    await expect(status).toHaveText('Saved hello.txt from a data URL');

    // expect: The page URL remains /download_modern.
    await expect(page).toHaveURL('/download_modern');
  });
});
