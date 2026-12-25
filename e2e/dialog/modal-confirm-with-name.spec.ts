// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Confirm closes the modal and reports the name entered', async ({ page }) => {
    // 1. Navigate to /dialog and click 'Open modal dialog'.
    await page.goto('/dialog');
    await page.getByRole('button', { name: 'Open modal dialog' }).click();

    // expect: The modal dialog is visible and #result shows 'Modal dialog is open'.
    const modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
    await expect(modal).toBeVisible();
    await expect(page.locator('#result')).toHaveText('Modal dialog is open');

    // 2. Fill the 'Your name' field (#modal-name) with 'Ada'.
    const nameInput = page.locator('#modal-name');
    await nameInput.fill('Ada');

    // expect: The 'Your name' field value is 'Ada'.
    await expect(nameInput).toHaveValue('Ada');

    // 3. Click the 'Confirm' button.
    await modal.getByRole('button', { name: 'Confirm' }).click();

    // expect: The modal dialog is no longer visible.
    await expect(modal).toBeHidden();

    // expect: #result shows exactly 'Modal dialog closed with: confirm (name: Ada)'.
    await expect(page.locator('#result')).toHaveText(
      'Modal dialog closed with: confirm (name: Ada)',
    );

    // expect: The page URL is still https://the-internet.herokuapp.com/dialog.
    await expect(page).toHaveURL('/dialog');

    // 4. Type 'hello' into the page field 'A field on the page'.
    const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
    await pageInput.fill('hello');

    // expect: The page field accepts input and has value 'hello' (page is interactive again after the modal closes).
    await expect(pageInput).toHaveValue('hello');
  });
});
