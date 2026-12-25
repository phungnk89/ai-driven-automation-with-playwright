// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Non-modal dialog', () => {
  test('Close button dismisses the non-modal dialog and Escape does not', async ({ page }) => {
    let nonModal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog and click 'Open non-modal dialog'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open non-modal dialog' }).click();

      // expect: The non-modal dialog is visible and #result shows 'Non-modal dialog is open'.
      nonModal = page.getByRole('dialog', { name: 'Non-modal dialog', exact: true });
      await expect(nonModal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Non-modal dialog is open');
    });

    await test.step('Press the Escape key.', async () => {
      await page.keyboard.press('Escape');

      // expect: The non-modal dialog stays visible (#result remains 'Non-modal dialog is open'); Escape only closes modal dialogs.
      await expect(nonModal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Non-modal dialog is open');
    });

    await test.step("Click the 'Close' button inside the non-modal dialog.", async () => {
      await nonModal.getByRole('button', { name: 'Close' }).click();

      // expect: The non-modal dialog is no longer visible.
      await expect(nonModal).toBeHidden();

      // expect: #result shows exactly 'Non-modal dialog closed'.
      await expect(page.locator('#result')).toHaveText('Non-modal dialog closed');

      // expect: The page field is still visible and editable (its value is preserved).
      const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
      await expect(pageInput).toBeVisible();
      await expect(pageInput).toBeEditable();
      await expect(pageInput).toHaveValue('');
    });

    await test.step("Click 'Open modal dialog' and then 'Confirm'.", async () => {
      await page.getByRole('button', { name: 'Open modal dialog' }).click();
      const modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });

      // expect: The modal dialog opens (its dialog is visible, #result shows 'Modal dialog is open').
      await expect(modal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');

      await modal.getByRole('button', { name: 'Confirm' }).click();

      // expect: After Confirm the modal closes and #result shows 'Modal dialog closed with: confirm' (modal works normally after using the non-modal dialog).
      await expect(modal).toBeHidden();
      await expect(page.locator('#result')).toHaveText('Modal dialog closed with: confirm');
    });
  });
});
