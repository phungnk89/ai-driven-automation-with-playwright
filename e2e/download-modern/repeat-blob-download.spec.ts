// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

test.describe('State, repeated downloads and errors', () => {
  test('Repeated downloads of the same Blob produce identical files', async ({
    page,
    tempDownloadDir: downloadDir,
  }) => {
    {
      // 1. Navigate to /download_modern and perform two consecutive Blob CSV downloads (click #blob-download twice, each time awaiting a new download event and saving the file).
      await page.goto('/download_modern');

      const firstDownloadPromise = page.waitForEvent('download');
      await page.locator('#blob-download').click();
      const firstDownload = await firstDownloadPromise;
      const firstPath = path.join(downloadDir, 'first-report.csv');
      await firstDownload.saveAs(firstPath);

      const secondDownloadPromise = page.waitForEvent('download');
      await page.locator('#blob-download').click();
      const secondDownload = await secondDownloadPromise;
      const secondPath = path.join(downloadDir, 'second-report.csv');
      await secondDownload.saveAs(secondPath);

      // expect: Two separate download events fire, both with suggested filename 'report.csv'.
      expect(firstDownload.suggestedFilename()).toBe('report.csv');
      expect(secondDownload.suggestedFilename()).toBe('report.csv');

      // expect: Both saved files exist, are 28 bytes and have byte-identical content 'name,count\napple,3\nbanana,5\n'.
      const firstBuffer = readFileSync(firstPath);
      const secondBuffer = readFileSync(secondPath);
      expect(statSync(firstPath).size).toBe(28);
      expect(statSync(secondPath).size).toBe(28);
      expect(firstBuffer.equals(secondBuffer)).toBe(true);
      expect(firstBuffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');
      expect(secondBuffer.toString('utf8')).toBe('name,count\napple,3\nbanana,5\n');

      // expect: #download-status still shows 'Saved report.csv (28 bytes, text/csv)'.
      await expect(page.locator('#download-status')).toHaveText(
        'Saved report.csv (28 bytes, text/csv)',
      );
    }
  });
});
