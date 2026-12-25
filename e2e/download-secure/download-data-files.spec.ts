// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

test.describe('File list and downloads', () => {
  test('Download structured data files (sample.csv and sample.json)', async ({
    openPage,
    tempDownloadDir: downloadDir,
  }) => {
    {
      let page: import('@playwright/test').Page;

      await test.step("With httpCredentials admin/admin, navigate to /download_secure and click 'sample.csv' while awaiting the download event.", async () => {
        ({ page } = await openPage({ httpCredentials: httpAuth }));
        await page.goto('/download_secure');
        const csvLink = page
          .locator('#content')
          .getByRole('link', { name: 'sample.csv', exact: true });
        const csvDownloadPromise = page.waitForEvent('download');
        await csvLink.click();
        const csvDownload = await csvDownloadPromise;

        // expect: A download event fires with suggestedFilename() 'sample.csv'.
        expect(csvDownload.suggestedFilename()).toBe('sample.csv');

        // expect: The saved file is non-empty (96 bytes at exploration time) and contains at least one comma and a newline (CSV text).
        const csvPath = path.join(downloadDir, 'sample.csv');
        await csvDownload.saveAs(csvPath);
        expect(statSync(csvPath).size).toBeGreaterThan(0);
        const csvText = readFileSync(csvPath, 'utf8');
        expect(csvText.length).toBeGreaterThan(0);
        expect(csvText).toContain(',');
        expect(csvText).toContain('\n');
      });

      await test.step("Click 'sample.json' while awaiting a second download event.", async () => {
        const jsonLink = page
          .locator('#content')
          .getByRole('link', { name: 'sample.json', exact: true });
        const jsonDownloadPromise = page.waitForEvent('download');
        await jsonLink.click();
        const jsonDownload = await jsonDownloadPromise;

        // expect: A second download event fires with suggestedFilename() 'sample.json'.
        expect(jsonDownload.suggestedFilename()).toBe('sample.json');

        // expect: The saved file is non-empty (95 bytes at exploration time) and its content parses as valid JSON.
        const jsonPath = path.join(downloadDir, 'sample.json');
        await jsonDownload.saveAs(jsonPath);
        expect(statSync(jsonPath).size).toBeGreaterThan(0);
        const jsonText = readFileSync(jsonPath, 'utf8');
        expect(jsonText.length).toBeGreaterThan(0);
        expect(() => JSON.parse(jsonText)).not.toThrow();

        // expect: The page is still at /download_secure with heading 'Secure File Downloader' visible.
        await expect(page).toHaveURL('/download_secure');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
        ).toBeVisible();
      });
    }
  });
});
