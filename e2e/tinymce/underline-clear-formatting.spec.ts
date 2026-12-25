// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Underline and clear formatting via the Format menu', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const clickFormatItem = async (item: string) => {
      await page.locator('.tox-menubar button', { hasText: 'Format' }).click();
      const menuItem = page
        .locator('.tox-menu .tox-collection__item:visible')
        .filter({ hasText: item });
      await expect(menuItem.first()).toBeVisible();
      await menuItem.first().click();
    };

    await test.step('Navigate to /tinymce, wait for the editor, replace the content with "Format me" and select all with ControlOrMeta+A.', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Format me');
      await page.keyboard.press('ControlOrMeta+A');

      // expect: Iframe body innerHTML is `<p>Format me</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Format me</p>');
    });

    await test.step('Open the Format menu and click "Underline".', async () => {
      await clickFormatItem('Underline');

      // expect: Iframe body innerHTML is `<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Format me</span></p>`.
      await expect(body).toHaveJSProperty(
        'innerHTML',
        '<p><span style="text-decoration: underline;" data-mce-style="text-decoration: underline;">Format me</span></p>',
      );
    });

    await test.step('Open the Format menu and click "Clear formatting".', async () => {
      await clickFormatItem('Clear formatting');

      // expect: Iframe body innerHTML is `<p>Format me</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Format me</p>');
    });
  });
});
