// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Open modal dialog blocks the page and keeps focus inside', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step('Navigate to /dialog.', async () => {
      await page.goto('/dialog');

      // expect: #result shows 'No dialog opened yet' and no dialog is visible.
      await expect(page.locator('#result')).toHaveText('No dialog opened yet');
      modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
      const nonModal = page.getByRole('dialog', { name: 'Non-modal dialog', exact: true });
      await expect(modal).toBeHidden();
      await expect(nonModal).toBeHidden();
    });

    await test.step("Click the 'Open modal dialog' button.", async () => {
      await page.getByRole('button', { name: 'Open modal dialog' }).click();

      // expect: Dialog with role 'dialog' and accessible name 'Modal dialog' becomes visible.
      await expect(modal).toBeVisible();

      // expect: Heading level 4 'Modal dialog' and text 'Pick an answer. Escape closes it without one.' are visible.
      await expect(modal.getByRole('heading', { name: 'Modal dialog', level: 4 })).toBeVisible();
      await expect(modal.getByText('Pick an answer. Escape closes it without one.')).toBeVisible();

      // expect: Textbox 'Your name' is focused and visible with an empty value.
      const nameInput = modal.getByRole('textbox', { name: 'Your name' });
      await expect(nameInput).toBeVisible();
      await expect(nameInput).toBeFocused();
      await expect(nameInput).toHaveValue('');

      // expect: Buttons 'Confirm' and 'Cancel' are visible.
      await expect(modal.getByRole('button', { name: 'Confirm' })).toBeVisible();
      await expect(modal.getByRole('button', { name: 'Cancel' })).toBeVisible();

      // expect: #result text changes to exactly 'Modal dialog is open'.
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');
    });

    await test.step('Press Tab several times and try to move focus or type into the page field behind the modal.', async () => {
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        // expect: Keyboard focus remains trapped within the modal dialog.
        // Chromium may briefly blur to <body> when cycling past the last control,
        // but focus must never land on page content outside the open modal dialog.
        const focusState = await page.evaluate(() => {
          const active = document.activeElement;
          const dialog = document.getElementById('modal-dialog')!;
          return {
            inDialog: dialog.contains(active),
            isBody: active === document.body,
            onPageInput: active?.id === 'page-input',
          };
        });
        expect(focusState.inDialog || focusState.isBody).toBe(true);
        expect(focusState.onPageInput).toBe(false);
      }

      const pageInput = page.locator('#page-input');

      // Attempting to focus the inert page field must not move focus out of the dialog.
      await pageInput.focus();
      const focusStillInside = await page.evaluate(() =>
        document.getElementById('modal-dialog')!.contains(document.activeElement),
      );
      expect(focusStillInside).toBe(true);

      // The modal backdrop blocks clicks on the page field.
      let clickBlocked = false;
      try {
        await pageInput.click({ timeout: 1000 });
      } catch {
        clickBlocked = true;
      }
      expect(clickBlocked).toBe(true);

      // Typing while the modal is open cannot reach the page field.
      await page.keyboard.type('hello');

      // expect: The page field 'A field on the page' cannot be focused or clicked while the modal is open (the modal backdrop blocks interaction); its value stays empty.
      await expect(pageInput).toHaveValue('');

      // expect: The modal dialog remains open and #result is still 'Modal dialog is open'.
      await expect(modal).toBeVisible();
      await expect(page.locator('#result')).toHaveText('Modal dialog is open');
    });
  });
});
