// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Indent and outdent multiple paragraphs', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const toolbar = page.locator('.tox-toolbar__primary');
    const increaseIndent = toolbar.locator('button[aria-label="Increase indent"]');
    const decreaseIndent = toolbar.locator('button[aria-label="Decrease indent"]');

    // 1. Navigate to /tinymce, wait for the editor, click into the iframe body, select all and type "Line one", press Enter, then type "Line two".
    await page.goto('/tinymce');
    await expect(page.locator('.tox-tinymce')).toBeVisible();
    await expect(body).toHaveText('Your content goes here.');
    await body.click();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('Line one');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Line two');

    // expect: Iframe body innerHTML is `<p>Line one</p><p>Line two</p>`.
    await expect(body).toHaveJSProperty('innerHTML', '<p>Line one</p><p>Line two</p>');

    // 2. Select all with ControlOrMeta+A and click the "Increase indent" toolbar button.
    await page.keyboard.press('ControlOrMeta+A');
    await increaseIndent.click();

    // expect: Iframe body innerHTML is `<p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line one</p><p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line two</p>`.
    await expect(body).toHaveJSProperty(
      'innerHTML',
      '<p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line one</p><p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line two</p>',
    );

    // expect: The "Decrease indent" button has aria-disabled "false".
    await expect(decreaseIndent).toHaveAttribute('aria-disabled', 'false');

    // 3. Click the "Decrease indent" toolbar button.
    await decreaseIndent.click();

    // expect: Iframe body innerHTML returns to `<p>Line one</p><p>Line two</p>`.
    await expect(body).toHaveJSProperty('innerHTML', '<p>Line one</p><p>Line two</p>');
  });
});
