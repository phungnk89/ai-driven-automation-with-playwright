// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { readFile } from 'node:fs/promises';

test.describe('Link navigation, downloads and overlay behavior', () => {
  test('PDF, CSV and Excel links download files without navigating', async ({ page }) => {
    const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
    const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
    const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

    const openDownloadsSubmenu = async () => {
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();
      await expect(downloadsLink).toBeVisible();
      await downloadsLink.hover();
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
      await expect(excelLink).toBeVisible();
    };

    await test.step("Navigate to /jqueryui/menu, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'PDF', 'CSV' a...", async () => {
      await openDownloadsSubmenu();

      // expect: All three download links are visible and enabled.
      for (const link of [pdfLink, csvLink, excelLink]) {
        await expect(link).toBeVisible();
        await expect(link).toBeEnabled();
      }
    });

    await test.step("Start `page.waitForEvent('download')` and click the 'PDF' link.", async () => {
      const [pdfDownload] = await Promise.all([page.waitForEvent('download'), pdfLink.click()]);

      // expect: A download event fires with suggestedFilename 'menu.pdf'.
      expect(pdfDownload.suggestedFilename()).toBe('menu.pdf');

      // expect: Page URL remains https://the-internet.herokuapp.com/jqueryui/menu and no navigation occurs.
      await expect(page).toHaveURL('/jqueryui/menu');

      // expect: The downloaded file is non-empty (observed 12029 bytes) and its first bytes are '%PDF-1.3'.
      const pdfPath = await pdfDownload.path();
      expect(pdfPath).not.toBeNull();
      const pdfBytes = await readFile(pdfPath!);
      expect(pdfBytes.length).toBeGreaterThan(0);
      expect(pdfBytes.toString('utf8', 0, 8)).toBe('%PDF-1.3');
    });

    await test.step("Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'CSV' with the download listener.", async () => {
      await openDownloadsSubmenu();
      const [csvDownload] = await Promise.all([page.waitForEvent('download'), csvLink.click()]);

      // expect: A download event fires with suggestedFilename 'menu.csv'.
      expect(csvDownload.suggestedFilename()).toBe('menu.csv');

      // expect: Page URL remains /jqueryui/menu.
      await expect(page).toHaveURL('/jqueryui/menu');

      // expect: Reading the downloaded file as UTF-8 yields exactly 'number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52' (observed 52 bytes).
      const csvPath = await csvDownload.path();
      expect(csvPath).not.toBeNull();
      const csvBytes = await readFile(csvPath!);
      expect(csvBytes.toString('utf8')).toBe(
        'number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52',
      );
    });

    await test.step("Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'Excel' with the download listener.", async () => {
      await openDownloadsSubmenu();
      const [excelDownload] = await Promise.all([page.waitForEvent('download'), excelLink.click()]);

      // expect: A download event fires with suggestedFilename 'menu.xls'.
      expect(excelDownload.suggestedFilename()).toBe('menu.xls');

      // expect: Page URL remains /jqueryui/menu.
      await expect(page).toHaveURL('/jqueryui/menu');
    });

    await test.step("(Optional API-level check) Request '/download/jqueryui/menu/menu.pdf', '/download/jqueryui/menu/menu.csv' and '/downl...", async () => {
      const pdfResponse = await page.request.get('/download/jqueryui/menu/menu.pdf');
      const csvResponse = await page.request.get('/download/jqueryui/menu/menu.csv');
      const excelResponse = await page.request.get('/download/jqueryui/menu/menu.xls');

      // expect: Each returns status 200 with header `content-disposition` containing `attachment; filename="menu.<ext>"`.
      const pdfHeaders = await pdfResponse.headers();
      const csvHeaders = await csvResponse.headers();
      const excelHeaders = await excelResponse.headers();
      expect(pdfResponse.status()).toBe(200);
      expect(pdfHeaders['content-disposition']).toContain('attachment; filename="menu.pdf"');
      expect(csvResponse.status()).toBe(200);
      expect(csvHeaders['content-disposition']).toContain('attachment; filename="menu.csv"');
      expect(excelResponse.status()).toBe(200);
      expect(excelHeaders['content-disposition']).toContain('attachment; filename="menu.xls"');

      // expect: Content types are 'application/pdf', 'text/csv;charset=utf-8' and 'application/vnd.ms-excel' respectively.
      expect(pdfHeaders['content-type']).toBe('application/pdf');
      expect(csvHeaders['content-type']).toBe('text/csv;charset=utf-8');
      expect(excelHeaders['content-type']).toBe('application/vnd.ms-excel');
    });
  });
});
