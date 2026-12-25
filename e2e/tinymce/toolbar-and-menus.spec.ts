// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initialization and editor structure', () => {
  test('Toolbar buttons and menu structure', async ({ page }) => {
    await test.step('Navigate to /tinymce and wait for the editor to be visible.', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(
        page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce'),
      ).toHaveText('Your content goes here.');

      // expect: `.tox-toolbar__primary` button aria-labels in order are: "Undo", "Redo", "Format Paragraph", "Bold", "Italic", "Align left", "Align center", "Align right", "Justify", "Decrease indent", "Increase indent".
      const labels = await page
        .locator('.tox-toolbar__primary button')
        .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')));
      expect(labels).toEqual([
        'Undo',
        'Redo',
        'Format Paragraph',
        'Bold',
        'Italic',
        'Align left',
        'Align center',
        'Align right',
        'Justify',
        'Decrease indent',
        'Increase indent',
      ]);
    });

    await test.step('Open the format dropdown button (`.tox-toolbar__primary button.tox-tbtn--select`).', async () => {
      await page.locator('.tox-toolbar__primary button.tox-tbtn--select').click();
      const topMenu = page.locator('.tox-menu').first();
      await expect(topMenu.locator('.tox-collection__item:visible').first()).toBeVisible();

      // expect: Top-level menu items are "Headings", "Inline", "Blocks" and "Align".
      await expect(topMenu.locator('.tox-collection__item:visible')).toHaveText(
        ['Headings', 'Inline', 'Blocks', 'Align'],
        { useInnerText: true },
      );

      // expect: Hovering "Headings" shows "Heading 1" through "Heading 6".
      await topMenu
        .locator('.tox-collection__item:visible')
        .filter({ hasText: /^Headings$/ })
        .hover();
      const submenu = page.locator('.tox-menu').last();
      await expect(submenu.locator('.tox-collection__item:visible').first()).toBeVisible();
      await expect(submenu.locator('.tox-collection__item:visible')).toHaveText(
        ['Heading 1', 'Heading 2', 'Heading 3', 'Heading 4', 'Heading 5', 'Heading 6'],
        { useInnerText: true },
      );

      // expect: Hovering "Blocks" shows "Paragraph", "Blockquote", "Div" and "Pre".
      await topMenu
        .locator('.tox-collection__item:visible')
        .filter({ hasText: /^Blocks$/ })
        .hover();
      await expect(page.locator('.tox-menu').last()).toContainText('Paragraph');
      await expect(
        page.locator('.tox-menu').last().locator('.tox-collection__item:visible'),
      ).toHaveText(['Paragraph', 'Blockquote', 'Div', 'Pre'], { useInnerText: true });

      // expect: Hovering "Inline" shows "Bold", "Italic", "Underline", "Strikethrough", "Superscript", "Subscript" and "Code".
      await topMenu
        .locator('.tox-collection__item:visible')
        .filter({ hasText: /^Inline$/ })
        .hover();
      await expect(page.locator('.tox-menu').last()).toContainText('Strikethrough');
      await expect(
        page.locator('.tox-menu').last().locator('.tox-collection__item:visible'),
      ).toHaveText(
        ['Bold', 'Italic', 'Underline', 'Strikethrough', 'Superscript', 'Subscript', 'Code'],
        { useInnerText: true },
      );

      // expect: Hovering "Align" shows "Left", "Center", "Right" and "Justify".
      await topMenu
        .locator('.tox-collection__item:visible')
        .filter({ hasText: /^Align$/ })
        .hover();
      await expect(page.locator('.tox-menu').last()).toContainText('Justify');
      await expect(
        page.locator('.tox-menu').last().locator('.tox-collection__item:visible'),
      ).toHaveText(['Left', 'Center', 'Right', 'Justify'], { useInnerText: true });
    });

    await test.step('Close the dropdown with Escape and inspect each menubar menu.', async () => {
      await page.keyboard.press('Escape');
      await expect(page.locator('.tox-menu')).toHaveCount(0);

      const menuItemTexts = async () =>
        (await page.locator('.tox-menu .tox-collection__item:visible').allInnerTexts()).map(
          (text) => text.split('\n')[0]?.trim(),
        );

      // expect: File menu contains "New document" and "Print...".
      await page.locator('.tox-menubar button', { hasText: 'File' }).click();
      expect(await menuItemTexts()).toEqual(['New document', 'Print...']);
      await page.keyboard.press('Escape');

      // expect: Edit menu contains Undo, Redo, Cut, Copy, Paste, "Paste as text" and "Select all".
      await page.locator('.tox-menubar button', { hasText: 'Edit' }).click();
      expect(await menuItemTexts()).toEqual([
        'Undo',
        'Redo',
        'Cut',
        'Copy',
        'Paste',
        'Paste as text',
        'Select all',
      ]);
      await page.keyboard.press('Escape');

      // expect: View menu contains only "Visual aids" (no source code or preview item).
      await page.locator('.tox-menubar button', { hasText: 'View' }).click();
      expect(await menuItemTexts()).toEqual(['Visual aids']);
      await page.keyboard.press('Escape');

      // expect: Insert menu contains "Horizontal line".
      await page.locator('.tox-menubar button', { hasText: 'Insert' }).click();
      expect(await menuItemTexts()).toEqual(['Horizontal line']);
      await page.keyboard.press('Escape');

      // expect: Format menu contains Bold, Italic, Underline, Strikethrough, Superscript, Subscript, Code, Formats, Blocks, Fonts, "Font sizes", Align, "Line height", "Text color", "Background color" and "Clear formatting".
      await page.locator('.tox-menubar button', { hasText: 'Format' }).click();
      expect(await menuItemTexts()).toEqual([
        'Bold',
        'Italic',
        'Underline',
        'Strikethrough',
        'Superscript',
        'Subscript',
        'Code',
        'Formats',
        'Blocks',
        'Fonts',
        'Font sizes',
        'Align',
        'Line height',
        'Text color',
        'Background color',
        'Clear formatting',
      ]);
    });
  });
});
