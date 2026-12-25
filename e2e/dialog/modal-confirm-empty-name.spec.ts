// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Confirm with an empty name omits the name suffix', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog, click 'Open modal dialog' and leave the 'Your name' field empty.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: The modal dialog is visible and the 'Your name' field value is empty.
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      await expect(modal).toBeVisible();
      const nameInput = modal.getByRole('textbox', { name: 'Your name' });
      await expect(nameInput).toHaveValue('');
    });

    await test.step("Click the 'Confirm' button.", async () => {
      await modal.getByRole('button', { name: 'Confirm' }).click();

      // expect: The modal dialog closes.
      await expect(modal).toBeHidden();

      // expect: #result shows exactly 'Modal dialog closed with: confirm' (no ' (name: ...)' suffix).
      await expect(page.locator('#result')).toHaveText('Modal dialog closed with: confirm');
    });
  });
});
