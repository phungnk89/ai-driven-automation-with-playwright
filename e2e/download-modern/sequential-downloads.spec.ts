// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('State, repeated downloads and errors', () => {
  test('Sequential browser-made downloads each fire and update the status', async ({ page }) => {
    let status: import('@playwright/test').Locator;

    await test.step('Navigate to /download_modern and click #blob-download while awaiting the download event.', async () => {
      await page.goto('/download_modern');
      status = page.locator('#download-status');
      const blobDownloadPromise = page.waitForEvent('download');
      await page.locator('#blob-download').click();
      const blobDownload = await blobDownloadPromise;

      // expect: A download named 'report.csv' fires.
      expect(blobDownload.suggestedFilename()).toBe('report.csv');

      // expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
      await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
    });

    await test.step('Click #fetch-download while awaiting the download event.', async () => {
      const fetchDownloadPromise = page.waitForEvent('download');
      await page.locator('#fetch-download').click();
      const fetchDownload = await fetchDownloadPromise;

      // expect: A second download named 'report.json' fires.
      expect(fetchDownload.suggestedFilename()).toBe('report.json');

      // expect: #download-status shows 'Saved report.json (28 bytes, application/json)' (replaced, not appended).
      await expect(status).toHaveText('Saved report.json (28 bytes, application/json)');
    });

    await test.step('Click #data-url-download while awaiting the download event.', async () => {
      const dataDownloadPromise = page.waitForEvent('download');
      await page.locator('#data-url-download').click();
      const dataDownload = await dataDownloadPromise;

      // expect: A third download named 'hello.txt' fires.
      expect(dataDownload.suggestedFilename()).toBe('hello.txt');

      // expect: #download-status shows 'Saved hello.txt from a data URL'.
      await expect(status).toHaveText('Saved hello.txt from a data URL');

      // expect: The page is still at /download_modern with heading 'Modern File Download' visible and all three controls still enabled.
      await expect(page).toHaveURL('/download_modern');
      await expect(
        page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
      ).toBeVisible();
      await expect(page.locator('#blob-download')).toBeEnabled();
      await expect(page.locator('#fetch-download')).toBeEnabled();
      await expect(page.locator('#data-url-download')).toBeEnabled();
    });
  });
});
