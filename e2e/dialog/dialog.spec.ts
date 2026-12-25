// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Modal dialog', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dialog (baseURL + /dialog).', async () => {
        await page.goto('/dialog');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Native Dialog' is visible.
        await expect(page.getByRole('heading', { name: 'Native Dialog', level: 3 })).toBeVisible();

        // expect: Buttons 'Open modal dialog' and 'Open non-modal dialog' are visible and enabled.
        const openModal = page.getByRole('button', { name: 'Open modal dialog' });
        const openNonModal = page.getByRole('button', { name: 'Open non-modal dialog' });
        await expect(openModal).toBeVisible();
        await expect(openModal).toBeEnabled();
        await expect(openNonModal).toBeVisible();
        await expect(openNonModal).toBeEnabled();

        // expect: Textbox 'A field on the page' (#page-input) is visible and empty.
        const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
        await expect(pageInput).toBeVisible();
        await expect(pageInput).toHaveValue('');

        // expect: Paragraph #result shows exactly 'No dialog opened yet'.
        await expect(page.locator('#result')).toHaveText('No dialog opened yet');

        // expect: Neither the 'Modal dialog' nor the 'Non-modal dialog' element is visible (both <dialog> elements are closed).
        await expect(page.getByRole('dialog', { name: 'Modal dialog', exact: true })).toBeHidden();
        await expect(
          page.getByRole('dialog', { name: 'Non-modal dialog', exact: true }),
        ).toBeHidden();
      });

      await test.step('Inspect the page header and footer links.', async () => {
        // expect: 'Skip to content' link targets '#content'.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );

        // expect: Home link 'The Internet: home' points to '/'.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );

        // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From modal-cancel.spec.ts
test.describe('modal-cancel', () => {
  test.describe('Modal dialog', () => {
    test('@regression Cancel closes the modal with the cancel return value', async ({ page }) => {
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
});

// From modal-confirm-empty-name.spec.ts
test.describe('modal-confirm-empty-name', () => {
  test.describe('Modal dialog', () => {
    test('@regression Confirm with an empty name omits the name suffix', async ({ page }) => {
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
});

// From modal-confirm-with-name.spec.ts
test.describe('modal-confirm-with-name', () => {
  test.describe('Modal dialog', () => {
    test('@regression Confirm closes the modal and reports the name entered', async ({ page }) => {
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
});

// From modal-enter-key-submit.spec.ts
test.describe('modal-enter-key-submit', () => {
  test.describe('Modal dialog', () => {
    test('@regression Pressing Enter in the name field submits with Confirm', async ({ page }) => {
      let modal: import('@playwright/test').Locator;
      let nameInput: import('@playwright/test').Locator;

      await test.step("Navigate to /dialog and click 'Open modal dialog'.", async () => {
        await page.goto('/dialog');
        await page.getByRole('button', { name: 'Open modal dialog' }).click();

        // expect: The modal dialog is visible and the 'Your name' field is focused.
        modal = page.getByRole('dialog', { name: 'Modal dialog', exact: true });
        nameInput = modal.getByRole('textbox', { name: 'Your name' });
        await expect(modal).toBeVisible();
        await expect(nameInput).toBeFocused();
      });

      await test.step("Type 'Ada' in the 'Your name' field and press Enter.", async () => {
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
  });
});

// From modal-escape.spec.ts
test.describe('modal-escape', () => {
  test.describe('Modal dialog', () => {
    test('@regression Escape closes the modal without a return value', async ({ page }) => {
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
});

// From modal-name-persistence.spec.ts
test.describe('modal-name-persistence', () => {
  test.describe('Modal dialog', () => {
    test('@regression Name value persists across reopenings but resets on reload', async ({
      page,
    }) => {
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
});

// From modal-open-blocks-page.spec.ts
test.describe('modal-open-blocks-page', () => {
  test.describe('Modal dialog', () => {
    test('@regression Open modal dialog blocks the page and keeps focus inside', async ({
      page,
    }) => {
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
        await expect(
          modal.getByText('Pick an answer. Escape closes it without one.'),
        ).toBeVisible();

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
});

// From non-modal-close-and-escape.spec.ts
test.describe('non-modal-close-and-escape', () => {
  test.describe('Non-modal dialog', () => {
    test('@regression Close button dismisses the non-modal dialog and Escape does not', async ({
      page,
    }) => {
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
});

// From non-modal-open.spec.ts
test.describe('non-modal-open', () => {
  test.describe('Non-modal dialog', () => {
    test('@regression Open non-modal dialog leaves the page usable', async ({ page }) => {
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
});
