// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Name value persists across reopenings but resets on reload', async ({ page }) => {
    let modal: import('@playwright/test').Locator;
    let nameInput: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog, open the modal, type 'Ada' into 'Your name', click 'Cancel'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open modal dialog' }).click();
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      nameInput = modal.getByRole('textbox', { name: 'Your name' });
      await nameInput.pressSequentially('Ada');
      await modal.getByRole('button', { name: 'Cancel' }).click();

      // expect: The modal closes and #result shows 'Modal dialog closed with: cancel (name: Ada)'.
      await expect(modal).toBeHidden();
      await expect(page.locator('#result')).toHaveText(
        'Modal dialog closed with: cancel (name: Ada)',
      );
    });

    await test.step("Click 'Open modal dialog' again and inspect the 'Your name' field.", async () => {
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: The modal reopens and #result shows 'Modal dialog is open'.
      await expect(modal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');

      // expect: The 'Your name' field still contains 'Ada' (the close handler does not clear the input).
      await expect(nameInput).toHaveValue('Ada');
    });

    await test.step("Reload the page, then click 'Open modal dialog'.", async () => {
      await page.reload();

      // expect: Before reopening, #result shows 'No dialog opened yet' and no dialog is visible.
      await expect(page.locator('#result')).toHaveText('No dialog opened yet');
      await expect(modal).toBeHidden();

      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: After reopening, the 'Your name' field is empty (reload cleared it) and #result shows 'Modal dialog is open'.
      await expect(nameInput).toHaveValue('');
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');
    });
  });
});
