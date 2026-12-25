// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync } from 'node:fs';

test.describe('Content-Disposition from the server', () => {
  test('UTF-8 filename from filename* is used for the saved file', async ({ page }) => {
    let link: import('@playwright/test').Locator;
    let download: import('@playwright/test').Download;

    await test.step("Navigate to /download_modern and register page.waitForEvent('download') before clicking the 'résumé.txt' link (href /...", async () => {
      await page.goto('/download_modern');
      link = page
        .locator('#disposition-links')
        .getByRole('link', { name: 'résumé.txt', exact: true });

      // expect: The link 'résumé.txt' is visible.
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', '/download_modern/file/utf8');
    });

    await test.step('Click the link and await the download event.', async () => {
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      download = await downloadPromise;

      // expect: A download event fires.
      expect(download).toBeTruthy();

      // expect: download.suggestedFilename() is 'résumé.txt' on Chromium (decoded from filename*=UTF-8''r%C3%A9sum%C3%A9.txt; the plain fallback value is 'resume.txt').
      expect(download.suggestedFilename()).toBe('résumé.txt');
    });

    await test.step('Save the download and read its bytes.', async () => {
      const filePath = await download.path();
      expect(filePath).not.toBeNull();
      const buffer = readFileSync(filePath!);

      // expect: The saved file is 44 bytes and contains the text 'A file whose name has accents: résumé.txt\n'.
      expect(buffer).toHaveLength(44);
      expect(buffer.toString('utf8')).toBe('A file whose name has accents: résumé.txt\n');

      // expect: The page remains at /download_modern (attachment downloads do not navigate).
      await expect(page).toHaveURL('/download_modern');
    });
  });
});
