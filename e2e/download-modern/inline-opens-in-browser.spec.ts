// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Content-Disposition from the server', () => {
  test('inline.txt opens in the browser and does not download', async ({ page }) => {
    let response: import('@playwright/test').Response;

    await test.step("Navigate to /download_modern, attach a download listener that records any download event, then click the 'inline.txt'...", async () => {
      await page.goto('/download_modern');
      let downloadFired = false;
      page.on('download', () => {
        downloadFired = true;
      });
      const responsePromise = page.waitForResponse((response) =>
        response.url().endsWith('/download_modern/file/inline'),
      );
      await page
        .locator('#disposition-links')
        .getByRole('link', { name: 'inline.txt', exact: true })
        .click();
      response = await responsePromise;

      // expect: No download event fires (the Content-Disposition value is 'inline; filename="inline.txt"').
      expect(downloadFired).toBe(false);
    });

    await test.step('Wait for the navigation to settle and inspect the resulting page.', async () => {
      await page.waitForLoadState('load');

      // expect: The URL becomes https://the-internet.herokuapp.com/download_modern/file/inline.
      await expect(page).toHaveURL('/download_modern/file/inline');

      // expect: The document response status is 200 with content type 'text/plain;charset=utf-8'.
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('text/plain;charset=utf-8');

      // expect: The page body displays the text 'This file opens in the browser instead of downloading.'.
      await expect(page.locator('body')).toContainText(
        'This file opens in the browser instead of downloading.',
      );

      // expect: The download status element of the original page is no longer shown (the browser navigated).
      await expect(page.locator('#download-status')).toHaveCount(0);
    });
  });
});
