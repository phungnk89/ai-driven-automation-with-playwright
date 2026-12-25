// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Cancel closes the modal with the cancel return value', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog and click 'Open modal dialog'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: The modal dialog is visible.
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      await expect(modal).toBeVisible();
    });

    await test.step("Fill the 'Your name' field with 'Grace', then click the 'Cancel' button.", async () => {
      await modal.getByRole('textbox', { name: 'Your name' }).fill('Grace');
      await modal.getByRole('button', { name: 'Cancel' }).click();

      // expect: The modal dialog closes.
      await expect(modal).toBeHidden();

      // expect: #result shows exactly 'Modal dialog closed with: cancel (name: Grace)' (return value is 'cancel', not 'confirm').
      await expect(page.locator('#result')).toHaveText(
        'Modal dialog closed with: cancel (name: Grace)',
      );
    });

    await test.step("Reopen the modal by clicking 'Open modal dialog' and click 'Cancel' without editing the name.", async () => {
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: #result was 'Modal dialog is open' after reopening.
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');

      await modal.getByRole('button', { name: 'Cancel' }).click();

      // expect: After Cancel, the modal closes and #result shows 'Modal dialog closed with: cancel (name: Grace)'.
      await expect(modal).toBeHidden();
      await expect(page.locator('#result')).toHaveText(
        'Modal dialog closed with: cancel (name: Grace)',
      );
    });
  });
});
