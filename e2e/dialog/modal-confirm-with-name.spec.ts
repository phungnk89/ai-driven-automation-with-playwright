// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Confirm closes the modal and reports the name entered', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog and click 'Open modal dialog'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: The modal dialog is visible and #result shows 'Modal dialog is open'.
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      await expect(modal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');
    });

    await test.step("Fill the 'Your name' field (#modal-name) with 'Ada'.", async () => {
      const nameInput = page.locator('#modal-name');
      await nameInput.fill('Ada');

      // expect: The 'Your name' field value is 'Ada'.
      await expect(nameInput).toHaveValue('Ada');
    });

    await test.step("Click the 'Confirm' button.", async () => {
      await modal.getByRole('button', { name: 'Confirm' }).click();

      // expect: The modal dialog is no longer visible.
      await expect(modal).toBeHidden();

      // expect: #result shows exactly 'Modal dialog closed with: confirm (name: Ada)'.
      await expect(page.locator('#result')).toHaveText(
        'Modal dialog closed with: confirm (name: Ada)',
      );

      // expect: The page URL is still https://the-internet.herokuapp.com/dialog.
      await expect(page).toHaveURL('/dialog');
    });

    await test.step("Type 'hello' into the page field 'A field on the page'.", async () => {
      const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
      await pageInput.fill('hello');

      // expect: The page field accepts input and has value 'hello' (page is interactive again after the modal closes).
      await expect(pageInput).toHaveValue('hello');
    });
  });
});
