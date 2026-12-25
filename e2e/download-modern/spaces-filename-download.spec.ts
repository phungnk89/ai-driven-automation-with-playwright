// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Content-Disposition from the server', () => {
  test('Filename containing spaces is preserved', async ({ page }) => {
    let link: import('@playwright/test').Locator;
    let download: import('@playwright/test').Download;

    await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'my report 2026.txt' link...", async () => {
      await page.goto('/download_modern');
      link = page
        .locator('#disposition-links')
        .getByRole('link', { name: 'my report 2026.txt', exact: true });

      // expect: The link 'my report 2026.txt' is visible.
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/download_modern/file/spaces');
    });

    await test.step('Click the link and await the download event.', async () => {
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;

      // expect: A download event fires.
      expect(download).toBeTruthy();

      // expect: download.suggestedFilename() is exactly 'my report 2026.txt' (spaces preserved, no URL encoding).
      expect(download.suggestedFilename()).toBe('my report 2026.txt');
    });

    await test.step('Save the download and read its bytes.', async () => {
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
});
