// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Fresh page auto-shows the modal after a short delay', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/entry_ad.', async () => {
      await page.goto('/entry_ad');

      // expect: Page title is 'The Internet' and heading 'Entry Ad' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Entry Ad', level: 3 })).toBeVisible();

      // expect: Paragraphs 'Displays an ad on page load.', 'If closed, it will not appear on subsequent page loads.', and 'To re-enable it, click here.' are visible with link 'click here' (id 'restart-ad').
      await expect(page.getByText('Displays an ad on page load.')).toBeVisible();
      await expect(
        page.getByText('If closed, it will not appear on subsequent page loads.'),
      ).toBeVisible();
      await expect(page.getByText('To re-enable it, click here.')).toBeVisible();
      const restartLink = page.getByRole('link', { name: 'click here' });
      await expect(restartLink).toBeVisible();
      await expect(restartLink).toHaveId('restart-ad');

      // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' exist in the DOM.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeAttached();
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
    });

    await test.step('Wait for the modal to become visible (expect #modal toBeVisible with a timeout of about 3 seconds).', async () => {
      const modal = page.locator('#modal');
      await expect(modal).toBeVisible({ timeout: 3000 });

      // expect: #modal becomes visible (display block) via the 500 ms showAd timer.
      await expect(modal).toHaveCSS('display', 'block');

      // expect: Modal title shows 'This is a modal window' (an h3).
      const modalTitle = modal.locator('.modal-title h3');
      await expect(modalTitle).toBeVisible();
      await expect(modalTitle).toHaveText('This is a modal window');

      // expect: Modal body contains the text about encouraging a user to take an action.
      await expect(modal.locator('.modal-body')).toContainText(
        "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something or disable their ad blocker).",
      );

      // expect: Modal footer shows the text 'Close'.
      await expect(modal.locator('.modal-footer')).toHaveText('Close');

      // expect: The .underlay backdrop is present inside #modal.
      await expect(modal.locator('.underlay')).toHaveCount(1);

      // expect: #page-footer is hidden (display none) while the modal is open.
      await expect(page.locator('#page-footer')).toBeHidden();
    });
  });
});
