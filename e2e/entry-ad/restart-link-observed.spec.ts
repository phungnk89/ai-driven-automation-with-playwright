// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Restart link reloads the page but leaves the ad suppressed (observed behavior)', async ({
    page,
  }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');
    const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
    const showAdTimerPattern = /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;
    const recordedResponses: Array<{
      path: string;
      method: string;
      status: number;
    }> = [];
    page.on('response', (response) => {
      const path = new URL(response.url()).pathname;
      if (path === '/entry-ad' || path === '/entry_ad') {
        recordedResponses.push({
          path,
          method: response.request().method(),
          status: response.status(),
        });
      }
    });

    await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', then reload and confirm the modal stays hidden.", async () => {
      await page.goto('/entry_ad');
      await expect(modal).toBeVisible({ timeout: 3000 });
      const dismissResponse = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname === '/entry_ad' &&
          response.request().method() === 'POST',
      );
      await modal.locator('.modal-footer').click();
      expect((await dismissResponse).status()).toBe(200);
      await expect(modal).toBeHidden();
      await page.reload();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
      await page.waitForTimeout(1000);

      // expect: Modal is hidden and footer visible after reload.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
    });

    await test.step("Click the 'click here' link (#restart-ad) while recording network responses.", async () => {
      recordedResponses.length = 0;
      await page.locator('#restart-ad').click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
      await page.waitForTimeout(2000);

      // expect: The click sends POST /entry-ad which returns HTTP 404, and a POST /entry_ad which returns HTTP 200.
      const failedRestartResponse = recordedResponses.find(
        (entry) => entry.path === '/entry-ad' && entry.method === 'POST',
      );
      const toggledResponse = recordedResponses.find(
        (entry) => entry.path === '/entry_ad' && entry.method === 'POST',
      );
      expect(failedRestartResponse).toBeDefined();
      expect(failedRestartResponse!.status).toBe(404);
      expect(toggledResponse).toBeDefined();
      expect(toggledResponse!.status).toBe(200);

      // expect: The page reloads (or attempts to reload) /entry_ad.
      await expect(page).toHaveURL('/entry_ad');
    });

    await test.step('Wait about 2 seconds after the click, then reload once more and wait about 1 second.', async () => {
      await page.reload();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
      await page.waitForTimeout(1000);

      // expect: In the current application the modal does not reappear: #modal remains hidden and #page-footer remains visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();

      // expect: The inline script does not contain the showAd timer.
      expect(await inlineScripts()).not.toMatch(showAdTimerPattern);
    });
  });
});
