// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { statSync } from 'node:fs';
import path from 'node:path';

test.describe('File list and downloads', () => {
  test('Download files chosen dynamically from the list', async ({
    openPage,
    tempDownloadDir: downloadDir,
  }) => {
    {
      let page: import('@playwright/test').Page;
      let labels: string[];

      await test.step("With httpCredentials admin/admin, navigate to /download_secure and read the first three file links' labels (at explor...", async () => {
        ({ page } = await openPage({ httpCredentials: httpAuth }));
        await page.goto('/download_secure');
        const fileLinks = page.locator('#content a');

        // expect: At least three file links are listed with non-empty labels.
        expect(await fileLinks.count()).toBeGreaterThanOrEqual(3);
        labels = (await fileLinks.allTextContents()).slice(0, 3).map((label) => label.trim());
        expect(labels).toHaveLength(3);
        for (const label of labels) {
          expect(label.length).toBeGreaterThan(0);
        }
      });

      await test.step("For each of the three labels, register page.waitForEvent('download'), click the link, await the download event and sa...", async () => {
        for (let i = 0; i < labels.length; i++) {
          const label = labels[i];
          const link = page.locator('#content').getByRole('link', { name: label, exact: true });
          const downloadPromise = page.waitForEvent('download');
          await link.click();
          const download = await downloadPromise;

          // expect: Each click fires a download event whose suggestedFilename() equals the clicked link's label exactly (including punctuation/underscores and long names).
          expect(download.suggestedFilename()).toBe(label);

          // expect: Each saved file exists and is non-empty.
          const savedPath = path.join(downloadDir, `download-${i}.bin`);
          await download.saveAs(savedPath);
          expect(statSync(savedPath).size).toBeGreaterThan(0);

          // expect: All three downloads succeed from the same page without navigation.
          await expect(page).toHaveURL('/download_secure');
        }
      });
    }
  });
});
