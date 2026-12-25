// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Awaited POST /entry_ad toggles the dismissed state and restores the ad on reload', async ({
    page,
  }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');
    const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
    const showAdTimerPattern = /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;

    await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', wait for dismissal, then reload and confirm the modal is su...", async () => {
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

      // expect: Modal hidden and footer visible with no showAd timer.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
      expect(await inlineScripts()).not.toMatch(showAdTimerPattern);
    });

    await test.step("From the page execute an awaited fetch('/entry_ad', { method: 'POST' }) and verify the response status.", async () => {
      const status = await page.evaluate(async () => {
        const response = await fetch('/entry_ad', { method: 'POST' });
        return response.status;
      });

      // expect: The response status is 200.
      expect(status).toBe(200);
    });

    await test.step('Reload the page and wait for the modal.', async () => {
      await page.reload();

      // expect: The server now emits the showAd timer again and #modal becomes visible after ~500 ms.
      await expect(modal).toBeVisible({ timeout: 3000 });
      expect(await inlineScripts()).toMatch(showAdTimerPattern);

      // expect: #page-footer is hidden while the modal is visible.
      await expect(pageFooter).toBeHidden();
    });
  });
});
