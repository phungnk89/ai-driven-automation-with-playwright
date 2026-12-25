// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

test.describe('File list and downloads', () => {
  test('Download a PDF file (sample.pdf)', async ({
    openPage,
    apiClient,
    tempDownloadDir: downloadDir,
  }) => {
    {
      // 1. With httpCredentials admin/admin, navigate to /download_secure and register page.waitForEvent('download') before clicking the link 'sample.pdf'.
      const { page } = await openPage({ httpCredentials: httpAuth });
      await page.goto('/download_secure');
      const link = page.locator('#content').getByRole('link', { name: 'sample.pdf', exact: true });

      // expect: The 'sample.pdf' link is visible.
      await expect(link).toBeVisible();

      // 2. Click the 'sample.pdf' link and await the download event.
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      const download = await downloadPromise;

      // expect: A download event fires with suggestedFilename() 'sample.pdf'.
      expect(download).toBeTruthy();
      expect(download.suggestedFilename()).toBe('sample.pdf');

      // 3. Save the download and inspect its bytes.
      const savedPath = path.join(downloadDir, 'sample.pdf');
      await download.saveAs(savedPath);

      // expect: The saved file exists and is non-empty (616 bytes at exploration time).
      const size = statSync(savedPath).size;
      expect(size).toBeGreaterThan(0);
      const buffer = readFileSync(savedPath);

      // expect: The file begins with the PDF magic bytes '%PDF'.
      expect(buffer.subarray(0, 4).toString('ascii')).toBe('%PDF');

      // expect: A request with the same credentials to /download_secure/sample.pdf returns 200 with content-type 'application/pdf' and Content-Disposition 'attachment; filename="sample.pdf"'.
      const api = await apiClient({ httpCredentials: httpAuth });
      const response = await api.get('/download_secure/sample.pdf');
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('application/pdf');
      expect(response.headers()['content-disposition']).toBe('attachment; filename="sample.pdf"');
    }
  });
});
