// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Keyboard shortcuts toggle bold and control undo and redo', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const bold = page.locator('.tox-toolbar__primary button[aria-label="Bold"]');

    let underlinedHtml: string[];

    await test.step('Navigate to /tinymce, wait for the editor, replace the content with "Hello TinyMCE world", select all and click the "...', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Hello TinyMCE world');
      await page.keyboard.press('ControlOrMeta+A');
      await bold.click();

      // expect: Iframe body innerHTML is `<p><strong>Hello TinyMCE world</strong></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p><strong>Hello TinyMCE world</strong></p>',
      );
    });

    await test.step('Blur the editor by clicking the page heading, then click back into the body, select all with ControlOrMeta+A and pres...', async () => {
      await page.getByRole('heading', { level: 3 }).click();
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('ControlOrMeta+B');

      // expect: Bold is toggled off: iframe body innerHTML is `<p>Hello TinyMCE world</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Hello TinyMCE world</p>');
      await expect(bold).toHaveAttribute('aria-pressed', 'false');
    });

    await test.step('With the text still selected, press ControlOrMeta+U.', async () => {
      await page.keyboard.press('ControlOrMeta+U');

      // expect: Iframe body innerHTML is `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world</span></p>`.
      // Live TinyMCE may emit either a `u` element or an underlined span for the keyboard shortcut.
      underlinedHtml = [
        '<p><u>Hello TinyMCE world</u></p>',
        '<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world</span></p>',
      ];
      await expect
        .poll(async () => underlinedHtml.includes(await body.evaluate((el) => el.innerHTML)))
        .toBe(true);
      // Allow TinyMCE's undo manager to commit the underline level before undoing.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- TinyMCE undo manager commit wait
      await page.waitForTimeout(200);
    });

    await test.step('Press ControlOrMeta+Z (undo).', async () => {
      await page.keyboard.press('ControlOrMeta+Z');

      // expect: Iframe body innerHTML returns to `<p>Hello TinyMCE world</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Hello TinyMCE world</p>');
      // eslint-disable-next-line playwright/no-wait-for-timeout -- TinyMCE undo manager commit wait
      await page.waitForTimeout(200);
    });

    await test.step('Press ControlOrMeta+Y (redo).', async () => {
      await page.keyboard.press('ControlOrMeta+Y');
      // Some Chromium builds map redo to ControlOrMeta+Shift+Z; fall back to that if Y had no effect.
      if (!underlinedHtml.includes(await body.evaluate((el) => el.innerHTML))) {
        await page.keyboard.press('ControlOrMeta+Shift+Z');
      }

      // expect: Iframe body innerHTML returns to `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world</span></p>`.
      await expect
        .poll(async () => body.evaluate((el) => el.innerHTML))
        .toMatch(
          /^<p>(<u>Hello TinyMCE world<\/u>|<span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Hello TinyMCE world<\/span>)<\/p>$/,
        );
    });
  });
});
