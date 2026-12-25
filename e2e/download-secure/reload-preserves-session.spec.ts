// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { pickNonEmptyTextFile } from '../../utils/downloads';
import { statSync } from 'node:fs';
import path from 'node:path';

test.describe('Edge cases and error handling', () => {
  test('Reload preserves authentication and downloads keep working', async ({
    openPage,
    tempDownloadDir: downloadDir,
  }) => {
    {
      // 1. With httpCredentials admin/admin, navigate to /download_secure and record the number of file links inside #content.
      const { page } = await openPage({ httpCredentials: httpAuth });
      const response = await page.goto('/download_secure');
      const fileLinks = page.locator('#content a');

      // expect: Status is 200, heading 'Secure File Downloader' is visible and at least one file link is listed.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);
      await expect(
        page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
      ).toBeVisible();
      const initialCount = await fileLinks.count();
      expect(initialCount).toBeGreaterThan(0);

      // 2. Reload the page (page.reload()).
      const reloadResponse = await page.reload();

      // expect: The reload succeeds without another 401 challenge (heading and file list remain visible).
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);
      await expect(
        page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
      ).toBeVisible();
      await expect(fileLinks.first()).toBeVisible();

      // expect: The number of file links is unchanged from before the reload.
      await expect(fileLinks).toHaveCount(initialCount);

      // 3. After the reload, register page.waitForEvent('download') and click 'sample.txt'.
      const fileName = await pickNonEmptyTextFile(page);
      const link = page.locator('#content').getByRole('link', { name: fileName, exact: true });
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      const download = await downloadPromise;

      // expect: A download event fires with suggestedFilename() 'sample.txt' and the saved file is non-empty.
      expect(download).toBeTruthy();
      expect(download.suggestedFilename()).toBe(fileName);
      const savedPath = path.join(downloadDir, path.basename(fileName));
      await download.saveAs(savedPath);
      expect(statSync(savedPath).size).toBeGreaterThan(0);

      // expect: The page remains at /download_secure.
      await expect(page).toHaveURL('/download_secure');
    }
  });
});
