// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Escape closes the modal without a return value', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog, click 'Open modal dialog', and fill 'Your name' with 'Ada'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open modal dialog' }).click();
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      const nameInput = modal.getByRole('textbox', { name: 'Your name' });
      await nameInput.fill('Ada');

      // expect: The modal dialog is visible and the name field value is 'Ada'.
      await expect(modal).toBeVisible();
      await expect(nameInput).toHaveValue('Ada');
    });

    await test.step("Press the Escape key (keyboard.press('Escape')).", async () => {
      await page.keyboard.press('Escape');

      // expect: The modal dialog closes.
      await expect(modal).toBeHidden();

      // expect: #result shows exactly 'Modal dialog closed with Escape' (the typed name and return value are ignored).
      await expect(page.locator('#result')).toHaveText('Modal dialog closed with Escape');

      // expect: The page field 'A field on the page' is usable again.
      const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
      await expect(pageInput).toBeVisible();
      await expect(pageInput).toBeEditable();
      await pageInput.fill('hello');
      await expect(pageInput).toHaveValue('hello');
    });

    await test.step("Click 'Open modal dialog' again, then click 'Confirm' without editing the name.", async () => {
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: The modal reopens and #result shows 'Modal dialog is open'.
      await expect(modal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');

      await modal.getByRole('button', { name: 'Confirm' }).click();

      // expect: After Confirm the modal closes and #result shows 'Modal dialog closed with: confirm (name: Ada)' (the Escape state does not persist to the next open).
      await expect(modal).toBeHidden();
      await expect(page.locator('#result')).toHaveText(
        'Modal dialog closed with: confirm (name: Ada)',
      );
    });
  });
});
