// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Pressing Enter in the name field submits with Confirm', async ({ page }) => {
    // 1. Navigate to /dialog and click 'Open modal dialog'.
    await page.goto('/dialog');
    await page.getByRole('button', { name: 'Open modal dialog' }).click();

    // expect: The modal dialog is visible and the 'Your name' field is focused.
    const modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
    const nameInput = modal.getByRole('textbox', { name: 'Your name' });
    await expect(modal).toBeVisible();
    await expect(nameInput).toBeFocused();

    // 2. Type 'Ada' in the 'Your name' field and press Enter.
    await nameInput.pressSequentially('Ada');
    await nameInput.press('Enter');

    // expect: The modal dialog closes (form method=dialog submits via the default 'Confirm' button).
    await expect(modal).toBeHidden();

    // expect: #result shows exactly 'Modal dialog closed with: confirm (name: Ada)'.
    await expect(page.locator('#result')).toHaveText(
      'Modal dialog closed with: confirm (name: Ada)',
    );
  });
});
