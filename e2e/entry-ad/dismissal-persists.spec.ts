// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Dismissal persists across page reloads', async ({ page }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');
    const inlineScripts = async () => (await page.locator('script').allTextContents()).join('\n');
    const showAdTimerPattern = /setTimeout\s*\(\s*\(\)\s*=>\s*\{\s*showAd\(\);\s*\}\s*,\s*500\s*\)/;

    await test.step("Navigate to /entry_ad, wait for the modal, click 'Close', and wait for the modal to hide.", async () => {
      await page.goto('/entry_ad');
      await expect(modal).toBeVisible({ timeout: 3000 });
      const responsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
      );
      await modal.locator('.modal-footer').click();
      const response = await responsePromise;

      // expect: POST /entry_ad returns 200 and #page-footer is visible.
      expect(response.status()).toBe(200);
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
    });

    await test.step('Reload the page and wait about 1 second.', async () => {
      await page.reload();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
      await page.waitForTimeout(1000);

      // expect: #modal stays hidden and #page-footer is visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();

      // expect: The inline script does not include the 500 ms showAd timer (server sees dismissed_ad truthy).
      expect(await inlineScripts()).not.toMatch(showAdTimerPattern);

      // expect: Page title remains 'The Internet' and heading 'Entry Ad' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();
    });

    await test.step('Reload the page a second time and wait about 1 second.', async () => {
      await page.reload();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: modal must not reappear after reload/click
      await page.waitForTimeout(1000);

      // expect: The modal still does not appear and the footer remains visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
    });
  });
});
