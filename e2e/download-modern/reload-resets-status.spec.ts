// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('State, repeated downloads and errors', () => {
  test('Reload resets the status text and downloads still work', async ({ page }) => {
    let status: import('@playwright/test').Locator;

    await test.step('Navigate to /download_modern, download the Blob CSV and verify the status is no longer the initial message.', async () => {
      await page.goto('/download_modern');
      status = page.locator('#download-status');
      const firstDownloadPromise = page.waitForEvent('download');
      await page.locator('#blob-download').click();
      await firstDownloadPromise;

      // expect: #download-status shows 'Saved report.csv (28 bytes, text/csv)'.
      await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: Heading 'Modern File Download' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
      ).toBeVisible();

      // expect: #download-status is reset to exactly 'Nothing downloaded yet'.
      await expect(status).toHaveText('Nothing downloaded yet');

      // expect: The data URL link still has download attribute 'hello.txt' and all four Content-Disposition links are visible.
      await expect(page.locator('#data-url-download')).toHaveAttribute('download', 'hello.txt');
      const links = page.locator('#disposition-links a');
      await expect(links).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(links.nth(i)).toBeVisible();
      }
    });

    await test.step("After the reload, register page.waitForEvent('download') and click #blob-download again.", async () => {
      const secondDownloadPromise = page.waitForEvent('download');
      await page.locator('#blob-download').click();
      const secondDownload = await secondDownloadPromise;

      // expect: A download event fires with suggested filename 'report.csv'.
      expect(secondDownload.suggestedFilename()).toBe('report.csv');

      // expect: #download-status again shows 'Saved report.csv (28 bytes, text/csv)'.
      await expect(status).toHaveText('Saved report.csv (28 bytes, text/csv)');
    });
  });
});
