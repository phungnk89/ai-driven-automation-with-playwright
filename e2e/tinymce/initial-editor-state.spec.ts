// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initialization and editor structure', () => {
  test('Initial editor state and hidden textarea', async ({ page }) => {
    let body: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/tinymce and wait for `.tox-tinymce` to be visible.', async () => {
      await page.goto('/tinymce');
      const editor = page.locator('.tox-tinymce');
      await expect(editor).toBeVisible();
      const frame = page.frameLocator('iframe.tox-edit-area__iframe');
      body = frame.locator('body#tinymce');
      await expect(body).toHaveText('Your content goes here.');

      // expect: Page title is "The Internet" and heading level 3 "An iFrame containing the TinyMCE WYSIWYG Editor" is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(
        page.getByRole('heading', {
          name: 'An iFrame containing the TinyMCE WYSIWYG Editor',
          level: 3,
        }),
      ).toBeVisible();

      // expect: The `.tox.tinymce` editor is visible with role "application" and aria-disabled "false".
      await expect(editor).toHaveAttribute('role', 'application');
      await expect(editor).toHaveAttribute('aria-disabled', 'false');

      // expect: Menubar buttons "File", "Edit", "View", "Insert" and "Format" are visible.
      for (const name of ['File', 'Edit', 'View', 'Insert', 'Format']) {
        await expect(page.locator('.tox-menubar button', { hasText: name })).toBeVisible();
      }
    });

    await test.step('Inspect the hidden source textarea `#mce_0`.', async () => {
      const textarea = page.locator('#mce_0');
      await expect(textarea).toHaveCount(1);

      // expect: `#mce_0` exists with aria-hidden "true" and computed display "none".
      await expect(textarea).toHaveAttribute('aria-hidden', 'true');
      expect(await textarea.evaluate((el) => getComputedStyle(el).display)).toBe('none');

      // expect: `#mce_0` value is "Your content goes here.".
      await expect(textarea).toHaveValue('Your content goes here.');
    });

    await test.step('Inspect the editor iframe and body.', async () => {
      const iframe = page.locator('iframe#mce_0_ifr');
      await expect(iframe).toHaveClass(/tox-edit-area__iframe/);

      // expect: `iframe#mce_0_ifr` (class "tox-edit-area__iframe") has title "Rich Text Area".
      await expect(iframe).toHaveAttribute('title', 'Rich Text Area');

      // expect: The iframe body (`body#tinymce`) has contenteditable "true" and innerHTML exactly `<p>Your content goes here.</p>`.
      await expect(body).toHaveAttribute('contenteditable', 'true');
      await expect(body).toHaveJSProperty('innerHTML', '<p>Your content goes here.</p>');

      // expect: The iframe body is visible and its text is "Your content goes here.".
      await expect(body).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
    });

    await test.step('Inspect initial toolbar and status bar state.', async () => {
      // expect: `.tox-statusbar__path` text is "p".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('p');

      const toolbar = page.locator('.tox-toolbar__primary');

      // expect: "Undo", "Redo" and "Decrease indent" buttons have aria-disabled "true".
      for (const label of ['Undo', 'Redo', 'Decrease indent']) {
        await expect(toolbar.locator(`button[aria-label="${label}"]`)).toHaveAttribute(
          'aria-disabled',
          'true',
        );
      }

      // expect: "Bold", "Italic", "Align left", "Align center", "Align right" and "Justify" have aria-pressed "false" and aria-disabled "false".
      for (const label of [
        'Bold',
        'Italic',
        'Align left',
        'Align center',
        'Align right',
        'Justify',
      ]) {
        const button = toolbar.locator(`button[aria-label="${label}"]`);
        await expect(button).toHaveAttribute('aria-pressed', 'false');
        await expect(button).toHaveAttribute('aria-disabled', 'false');
      }

      // expect: The format dropdown button has label text "Paragraph" (aria-label "Format Paragraph").
      const formatButton = toolbar.locator('button.tox-tbtn--select');
      await expect(formatButton).toHaveText('Paragraph');
      await expect(formatButton).toHaveAttribute('aria-label', 'Format Paragraph');
    });
  });
});
