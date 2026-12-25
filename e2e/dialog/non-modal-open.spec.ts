// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Non-modal dialog', () => {
  test('Open non-modal dialog leaves the page usable', async ({ page }) => {
    let nonModal: import('@playwright/test').Locator;

    await test.step("Navigate to /dialog and click 'Open non-modal dialog'.", async () => {
      await page.goto('/dialog');
      await page.getByRole('button', { name: 'Open non-modal dialog' }).click();

      // expect: Dialog with role 'dialog' and accessible name 'Non-modal dialog' becomes visible.
      nonModal = page.getByRole('dialog', { name: 'Non-modal dialog', exact: true });
      await expect(nonModal).toBeVisible();

      // expect: Heading level 4 'Non-modal dialog', text 'You can still use the page behind me.' and button 'Close' are visible.
      await expect(
        nonModal.getByRole('heading', { name: 'Non-modal dialog', level: 4 }),
      ).toBeVisible();
      await expect(nonModal.getByText('You can still use the page behind me.')).toBeVisible();
      await expect(nonModal.getByRole('button', { name: 'Close' })).toBeVisible();

      // expect: #result text changes to exactly 'Non-modal dialog is open'.
      await expect(page.locator('#result')).toHaveText('Non-modal dialog is open');

      // expect: The modal dialog is not open.
      await expect(page.getByRole('dialog', { name: 'Modal dialog', exact: true })).toBeHidden();
    });

    await test.step("While the non-modal dialog stays open, fill the page field 'A field on the page' with 'hello' and press Tab through f...", async () => {
      const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
      await pageInput.fill('hello');

      // expect: The page field is clickable and accepts input; its value becomes 'hello' (the page behind remains interactive).
      await expect(pageInput).toHaveValue('hello');

      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
      }

      // expect: The non-modal dialog remains visible and #result is still 'Non-modal dialog is open'.
      await expect(nonModal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Non-modal dialog is open');
      await expect(pageInput).toHaveValue('hello');
    });
  });
});
