// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Replace content by typing and sync the hidden textarea (API guidance)', async ({
    page,
  }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');

    await test.step('Navigate to /tinymce, wait for the editor, click the iframe body, press ControlOrMeta+A and type "Hello TinyMCE world".', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Hello TinyMCE world');

      // expect: The iframe body innerHTML is exactly `<p>Hello TinyMCE world</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Hello TinyMCE world</p>');

      // expect: The original text "Your content goes here." is no longer present in the iframe body.
      await expect(body).not.toContainText('Your content goes here.');

      // expect: `.tox-statusbar__path` text is "p".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('p');

      // expect: The "Undo" button is enabled (aria-disabled "false").
      await expect(page.locator('.tox-toolbar__primary button[aria-label="Undo"]')).toHaveAttribute(
        'aria-disabled',
        'false',
      );
    });

    await test.step('Check the hidden textarea before any API sync.', async () => {
      // expect: `#mce_0` value is still "Your content goes here." (TinyMCE does not update the textarea during typing).
      await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');
    });

    await test.step('Click the page heading to blur the editor and re-check the textarea.', async () => {
      await page.getByRole('heading', { level: 3 }).click();

      // expect: The iframe body still contains `<p>Hello TinyMCE world</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Hello TinyMCE world</p>');

      // expect: `#mce_0` value is still "Your content goes here." (observed no auto-sync on blur).
      await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');
    });

    await test.step("API-only guidance: invoke `tinymce.triggerSave()` in the page and read the textarea (or call `tinymce.get('mce_0').ge...", async () => {
      await page.evaluate(() => {
        (window as unknown as { tinymce: { triggerSave: () => void } }).tinymce.triggerSave();
      });

      // expect: After `tinymce.triggerSave()`, `#mce_0` value becomes `<p>Hello TinyMCE world</p>`.
      await expect(page.locator('#mce_0')).toHaveValue('<p>Hello TinyMCE world</p>');

      // expect: `tinymce.get('mce_0').getContent()` returns the same HTML `<p>Hello TinyMCE world</p>`.
      const html = await page.evaluate(() =>
        (
          window as unknown as {
            tinymce: { get: (id: string) => { getContent: () => string } };
          }
        ).tinymce
          .get('mce_0')
          .getContent(),
      );
      expect(html).toBe('<p>Hello TinyMCE world</p>');
    });
  });
});
