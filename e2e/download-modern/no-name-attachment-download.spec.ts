// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Content-Disposition from the server', () => {
  test('attachment without a filename derives a name from the URL', async ({ page }) => {
    // 1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'no name' link (href /download_modern/file/no_name).
    await page.goto('/download_modern');
    const link = page
      .locator('#disposition-links')
      .getByRole('link', { name: 'no name', exact: true });

    // expect: The link 'no name' is visible.
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/download_modern/file/no_name');

    // 2. Click the link and await the download event.
    const downloadPromise = page.waitForEvent('download');
    await link.click();
    const download = await downloadPromise;

    // expect: A download event fires.
    expect(download).toBeTruthy();

    // expect: download.suggestedFilename() is 'no_name.txt' in Chromium (the server sends 'Content-Disposition: attachment' with no filename, so the browser derives the base name from the URL path 'no_name' and adds the .txt extension from the text/plain content type).
    expect(download.suggestedFilename()).toBe('no_name.txt');

    // 3. Save the download and read its bytes.
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const buffer = readFileSync(filePath!);

    // expect: The saved file is 59 bytes and contains 'A file without a name; the browser picks one from the URL.\n'.
    expect(buffer).toHaveLength(59);
    expect(buffer.toString('utf8')).toBe(
      'A file without a name; the browser picks one from the URL.\n',
    );

    // expect: The page URL remains /download_modern.
    await expect(page).toHaveURL('/download_modern');
  });
});
