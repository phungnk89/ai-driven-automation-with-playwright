// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Following status code links', () => {
  test('Direct navigation and reload keep the matching HTTP status response', async ({ page }) => {
    await test.step('For each code in [200, 301, 404, 500], navigate directly to /status_codes/<code> with page.goto (no clicking).', async () => {
      for (const code of [200, 301, 404, 500]) {
        const response = await page.goto(`/status_codes/${code}`);

        // expect: response.status() equals the code in the URL (200, 301, 404, 500 respectively).
        expect(response?.status()).toBe(code);

        // expect: URL stays at /status_codes/<code> (no redirect, including for 301).
        await expect(page).toHaveURL(`/status_codes/${code}`);

        // expect: The page shows heading level 3 "Status Codes" and text "This page returned a <code> status code." for that code.
        await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
        await expect(page.locator('#content')).toContainText(
          `This page returned a ${code} status code.`,
        );

        // expect: The "here" link href is "/status_codes".
        await expect(page.locator('#content a').first()).toHaveAttribute('href', '/status_codes');
      }
    });

    await test.step('On /status_codes/500, call page.reload() and keep the response.', async () => {
      await page.goto('/status_codes/500');
      const reload500 = await page.reload();

      // expect: The reload response status is 500.
      expect(reload500?.status()).toBe(500);

      // expect: URL is still /status_codes/500 and the text "This page returned a 500 status code." is visible.
      await expect(page).toHaveURL('/status_codes/500');
      await expect(page.locator('#content')).toContainText('This page returned a 500 status code.');
    });

    await test.step('Navigate to /status_codes/301, then call page.reload() and keep the response.', async () => {
      await page.goto('/status_codes/301');
      const reload301 = await page.reload();

      // expect: The reload response status is 301.
      expect(reload301?.status()).toBe(301);

      // expect: URL is still /status_codes/301 and the text "This page returned a 301 status code." is visible.
      await expect(page).toHaveURL('/status_codes/301');
      await expect(page.locator('#content')).toContainText('This page returned a 301 status code.');
    });

    await test.step('On /status_codes/301, click the "here" link.', async () => {
      await page.locator('#content a').first().click();

      // expect: URL becomes /status_codes and the 4 status links are visible.
      await expect(page).toHaveURL('/status_codes');
      const links = page.locator('#content ul li a');
      await expect(links).toHaveCount(4);
      await expect(links).toHaveText(['200', '301', '404', '500']);
    });
  });
});
