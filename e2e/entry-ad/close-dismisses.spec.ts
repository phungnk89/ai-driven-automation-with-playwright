// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Close control dismisses the modal and restores the footer', async ({ page }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
      await page.goto('/entry_ad');
      await expect(modal).toBeVisible({ timeout: 3000 });

      // expect: #modal is visible and #page-footer is hidden.
      await expect(modal).toBeVisible();
      await expect(pageFooter).toBeHidden();
    });

    await test.step("Click the 'Close' text inside #modal .modal-footer while listening for the POST /entry_ad response.", async () => {
      const responsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
      );
      await modal.locator('.modal-footer').click();
      const response = await responsePromise;

      // expect: A POST request to /entry_ad is sent and returns HTTP 200.
      expect(response.status()).toBe(200);

      // expect: #modal becomes hidden (display none).
      await expect(modal).toBeHidden();

      // expect: #page-footer becomes visible again.
      await expect(pageFooter).toBeVisible();

      // expect: URL remains https://the-internet.herokuapp.com/entry_ad and heading 'Entry Ad' is visible.
      await expect(page).toHaveURL('/entry_ad');
      await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();
    });
  });
});
