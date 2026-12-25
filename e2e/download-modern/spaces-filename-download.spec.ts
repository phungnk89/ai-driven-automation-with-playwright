// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Content-Disposition from the server', () => {
  test('Filename containing spaces is preserved', async ({ page }) => {
    // 1. Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'my report 2026.txt' link (href /download_modern/file/spaces).
    await page.goto('/download_modern');
    const link = page
      .locator('#disposition-links')
      .getByRole('link', { name: 'my report 2026.txt', exact: true });

    // expect: The link 'my report 2026.txt' is visible.
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/download_modern/file/spaces');

    // 2. Click the link and await the download event.
    const downloadPromise = page.waitForEvent('download');
    await link.click();
    const download = await downloadPromise;

    // expect: A download event fires.
    expect(download).toBeTruthy();

    // expect: download.suggestedFilename() is exactly 'my report 2026.txt' (spaces preserved, no URL encoding).
    expect(download.suggestedFilename()).toBe('my report 2026.txt');

    // 3. Save the download and read its bytes.
    const filePath = await download.path();
    expect(filePath).not.toBeNull();
    const buffer = readFileSync(filePath!);

    // expect: The saved file is 30 bytes and contains 'A file whose name has spaces.\n'.
    expect(buffer).toHaveLength(30);
    expect(buffer.toString('utf8')).toBe('A file whose name has spaces.\n');

    // expect: The page URL remains /download_modern.
    await expect(page).toHaveURL('/download_modern');
  });
});
