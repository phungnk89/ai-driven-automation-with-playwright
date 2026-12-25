// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Bold, italic, and center alignment with undo and redo', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const toolbar = page.locator('.tox-toolbar__primary');
    const bold = toolbar.locator('button[aria-label="Bold"]');
    const italic = toolbar.locator('button[aria-label="Italic"]');
    const alignCenter = toolbar.locator('button[aria-label="Align center"]');
    const undo = toolbar.locator('button[aria-label="Undo"]');
    const redo = toolbar.locator('button[aria-label="Redo"]');

    await test.step('Navigate to /tinymce, wait for the editor, replace the content with "Hello TinyMCE world" (body click, ControlOrMeta+...', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Hello TinyMCE world');
      await page.keyboard.press('ControlOrMeta+A');

      // expect: Iframe body innerHTML is `<p>Hello TinyMCE world</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Hello TinyMCE world</p>');
    });

    await test.step('Click the "Bold" toolbar button.', async () => {
      await bold.click();

      // expect: Iframe body innerHTML is `<p><strong>Hello TinyMCE world</strong></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p><strong>Hello TinyMCE world</strong></p>',
      );

      // expect: The "Bold" button has aria-pressed "true".
      await expect(bold).toHaveAttribute('aria-pressed', 'true');

      // expect: The "Undo" button has aria-disabled "false".
      await expect(undo).toHaveAttribute('aria-disabled', 'false');
    });

    await test.step('Click the "Italic" toolbar button.', async () => {
      await italic.click();

      // expect: Iframe body innerHTML is `<p><em><strong>Hello TinyMCE world</strong></em></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p><em><strong>Hello TinyMCE world</strong></em></p>',
      );

      // expect: The "Italic" button has aria-pressed "true".
      await expect(italic).toHaveAttribute('aria-pressed', 'true');
    });

    await test.step('Click the "Align center" toolbar button.', async () => {
      await alignCenter.click();

      // expect: Iframe body innerHTML is `<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>',
      );

      // expect: The "Align center" button has aria-pressed "true".
      await expect(alignCenter).toHaveAttribute('aria-pressed', 'true');
    });

    await test.step('Click "Undo".', async () => {
      await undo.click();

      // expect: Iframe body innerHTML returns to `<p><em><strong>Hello TinyMCE world</strong></em></p>` (center alignment removed, bold and italic preserved).
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p><em><strong>Hello TinyMCE world</strong></em></p>',
      );
    });

    await test.step('Click "Redo".', async () => {
      await redo.click();

      // expect: Iframe body innerHTML returns to `<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p style="text-align: center;" data-mce-style="text-align: center;"><em><strong>Hello TinyMCE world</strong></em></p>',
      );
    });
  });
});
