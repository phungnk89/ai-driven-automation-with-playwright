// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { pickNonEmptyTextFile } from '../../utils/downloads';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

test.describe('File list and downloads', () => {
  test('Download a plain text file (sample.txt)', async ({
    openPage,
    tempDownloadDir: downloadDir,
  }) => {
    {
      // 1. With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clicking the link 'sample.txt'.
      const { page } = await openPage({ httpCredentials: httpAuth });
      await page.goto('/download_secure');
      const fileName = await pickNonEmptyTextFile(page);
      const link = page.locator('#content').getByRole('link', { name: fileName, exact: true });

      // expect: Heading 'Secure File Downloader' and the 'sample.txt' link are visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
      ).toBeVisible();
      await expect(link).toBeVisible();

      // 2. Click the 'sample.txt' link and await the download event.
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      const download = await downloadPromise;

      // expect: A download event fires.
      expect(download).toBeTruthy();

      // expect: download.suggestedFilename() is 'sample.txt'.
      expect(download.suggestedFilename()).toBe(fileName);

      // expect: The page URL remains https://the-internet.herokuapp.com/download_secure.
      await expect(page).toHaveURL('/download_secure');

      // 3. Save the download to a temporary directory and inspect it.
      const savedPath = path.join(downloadDir, path.basename(fileName));
      await download.saveAs(savedPath);

      // expect: The saved file exists, is non-empty (16 bytes at exploration time) and its contents are readable text.
      const size = statSync(savedPath).size;
      expect(size).toBeGreaterThan(0);
      const text = readFileSync(savedPath, 'utf8');
      expect(text.trim().length).toBeGreaterThan(0);
      // eslint-disable-next-line no-control-regex -- printable ASCII + tab/LF/CR
      expect(text).toMatch(/^[\x09\x0A\x0D\x20-\x7E]+$/);
    }
  });
});
