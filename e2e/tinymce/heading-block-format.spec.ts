// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Editing and formatting', () => {
  test('Switch block format to Heading 1 and back to Paragraph', async ({ page }) => {
    const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
    const formatButton = page.locator('.tox-toolbar__primary button.tox-tbtn--select');

    const chooseFromFormatMenu = async (parent: string, item: string) => {
      await formatButton.click();
      const topMenu = page.locator('.tox-menu').first();
      await topMenu
        .locator('.tox-collection__item:visible')
        .filter({ hasText: new RegExp(`^${parent}$`) })
        .hover();
      const itemLocator = page
        .locator('.tox-menu')
        .last()
        .locator('.tox-collection__item:visible')
        .filter({ hasText: new RegExp(`^${item}$`) });
      await expect(itemLocator).toBeVisible();
      await itemLocator.click();
    };

    await test.step('Navigate to /tinymce, wait for the editor, click the format dropdown, hover "Headings" and click "Heading 1".', async () => {
      await page.goto('/tinymce');
      await expect(page.locator('.tox-tinymce')).toBeVisible();
      await expect(body).toHaveText('Your content goes here.');
      await chooseFromFormatMenu('Headings', 'Heading 1');

      // expect: Iframe body innerHTML is `<h1>Your content goes here.</h1>`.
      await expect(body).toHaveJSProperty('innerHTML', '<h1>Your content goes here.</h1>');

      // expect: `.tox-statusbar__path` text is "h1".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('h1');

      // expect: The format dropdown button label text is "Heading 1" and its aria-label is "Format Heading 1".
      await expect(formatButton).toHaveText('Heading 1');
      await expect(formatButton).toHaveAttribute('aria-label', 'Format Heading 1');
    });

    await test.step('Click into the iframe body, select all with ControlOrMeta+A and type "Title text".', async () => {
      await body.click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('Title text');

      // expect: Iframe body innerHTML is `<h1>Title text</h1>`.
      await expect(body).toHaveJSProperty('innerHTML', '<h1>Title text</h1>');
    });

    await test.step('Open the format dropdown, hover "Blocks" and click "Paragraph".', async () => {
      await chooseFromFormatMenu('Blocks', 'Paragraph');

      // expect: Iframe body innerHTML is `<p>Title text</p>`.
      await expect(body).toHaveJSProperty('innerHTML', '<p>Title text</p>');

      // expect: `.tox-statusbar__path` text is "p".
      await expect(page.locator('.tox-statusbar__path')).toHaveText('p');

      // expect: The format dropdown button label text is "Paragraph".
      await expect(formatButton).toHaveText('Paragraph');
    });
  });
});
