// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Clear content, insert a horizontal line, and start a new document', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const clickMenuItem = async (menu: string, item: string) => {
      await page.locator('.tox-menubar button', { hasText: menu }).click();
      const menuItem = page
        .locator('.tox-menu .tox-collection__item:visible')
        .filter({ hasText: item });
      await expect(menuItem.first()).toBeVisible();
      await menuItem.first().click();
    };

    await test.step('Navigate to /tinymce, wait for the editor, click into the iframe body, press ControlOrMeta+A and press Backspace.', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('Backspace');

      // expect: Iframe body innerHTML is exactly `<p><br data-mce-bogus="1"></p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p><br data-mce-bogus="1"></p>');

      // expect: `.tox-statusbar__path` text is "p".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('p');

      // expect: The "Bold" button has aria-pressed "false".
      await expect(page.locator('.tox-toolbar__primary button[aria-label="Bold"]')).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    });

    await test.step('Open the Insert menu and click "Horizontal line".', async () => {
      await clickMenuItem('Insert', 'Horizontal line');

      // expect: Iframe body innerHTML is `<hr><p><br data-mce-bogus="1"></p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<hr><p><br data-mce-bogus="1"></p>');

      // expect: `.tox-statusbar__path` text is "p".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('p');
    });

    await test.step('Open the File menu and click "New document".', async () => {
      await clickMenuItem('File', 'New document');

      // expect: Iframe body innerHTML is reset to `<p><br data-mce-bogus="1"></p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p><br data-mce-bogus="1"></p>');

      // expect: No confirmation or other `.tox-dialog` is shown (count 0).
      await expect(page.locator('.tox-dialog')).toHaveCount(0);

      // expect: The page URL remains https://the-internet.herokuapp.com/tinymce.
      await expect(page).toHaveURL('/tinymce');
    });
  });
});
