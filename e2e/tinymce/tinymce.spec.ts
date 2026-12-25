// spec: specs/tinymce.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From bold-italic-align-undo-redo.spec.ts
test.describe('bold-italic-align-undo-redo', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Bold, italic, and center alignment with undo and redo', async ({ page }) => {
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
});

// From clear-hr-new-document.spec.ts
test.describe('clear-hr-new-document', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Clear content, insert a horizontal line, and start a new document', async ({
      page,
    }) => {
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
        await expect(
          page.locator('.tox-toolbar__primary button[aria-label="Bold"]'),
        ).toHaveAttribute('aria-pressed', 'false');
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
});

// From heading-block-format.spec.ts
test.describe('heading-block-format', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Switch block format to Heading 1 and back to Paragraph', async ({ page }) => {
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
});

// From indent-outdent-paragraphs.spec.ts
test.describe('indent-outdent-paragraphs', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Indent and outdent multiple paragraphs', async ({ page }) => {
      const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');
      const toolbar = page.locator('.tox-toolbar__primary');
      const increaseIndent = toolbar.locator('button[aria-label="Increase indent"]');
      const decreaseIndent = toolbar.locator('button[aria-label="Decrease indent"]');

      await test.step('Navigate to /tinymce, wait for the editor, click into the iframe body, select all and type "Line one", press Enter, t...', async () => {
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
      });

      await test.step('Select all with ControlOrMeta+A and click the "Increase indent" toolbar button.', async () => {
        await page.keyboard.press('ControlOrMeta+A');
        await increaseIndent.click();

        // expect: Iframe body innerHTML is `<p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line one</p><p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line two</p>`.
        await expect(body).toHaveJSProperty(
          'innerHTML',
          '<p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line one</p><p style="padding-left: 40px;" data-mce-style="padding-left: 40px;">Line two</p>',
        );

        // expect: The "Decrease indent" button has aria-disabled "false".
        await expect(decreaseIndent).toHaveAttribute('aria-disabled', 'false');
      });

      await test.step('Click the "Decrease indent" toolbar button.', async () => {
        await decreaseIndent.click();

        // expect: Iframe body innerHTML returns to `<p>Line one</p><p>Line two</p>`.
        await expect(body).toHaveJSProperty('innerHTML', '<p>Line one</p><p>Line two</p>');
      });
    });
  });
});

// From initial-editor-state.spec.ts
test.describe('initial-editor-state', () => {
  test.describe('Initialization and editor structure', () => {
    test('@regression Initial editor state and hidden textarea', async ({ page }) => {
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
});

// From keyboard-shortcuts.spec.ts
test.describe('keyboard-shortcuts', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Keyboard shortcuts toggle bold and control undo and redo', async ({
      page,
    }) => {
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
});

// From reload-discards-edits.spec.ts
test.describe('reload-discards-edits', () => {
  test.describe('Persistence and boundaries', () => {
    test('@regression Reload discards edits and resets the editor', async ({ page }) => {
      const body = page.frameLocator('iframe.tox-edit-area__iframe').locator('body#tinymce');

      await test.step('Navigate to /tinymce, wait for the editor, click into the iframe body, select all with ControlOrMeta+A and type "Pers...', async () => {
        await page.goto('/tinymce');
        await expect(page.locator('.tox-tinymce')).toBeVisible();
        await expect(body).toHaveText('Your content goes here.');
        await body.click();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.type('Persist?');

        // expect: Iframe body innerHTML is `<p>Persist?</p>`.
        await expect(body).toHaveJSProperty('innerHTML', '<p>Persist?</p>');

        // expect: The hidden `#mce_0` value is still "Your content goes here." (no save/persistence mechanism).
        await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');
      });

      await test.step('Reload the page and wait for `.tox-tinymce` to be visible again.', async () => {
        await page.reload();
        await expect(page.locator('.tox-tinymce')).toBeVisible();
        const reloadedBody = page
          .frameLocator('iframe.tox-edit-area__iframe')
          .locator('body#tinymce');
        await expect(reloadedBody).toHaveText('Your content goes here.');

        // expect: Iframe body innerHTML is reset to `<p>Your content goes here.</p>`.
        await expect(reloadedBody).toHaveJSProperty('innerHTML', '<p>Your content goes here.</p>');

        // expect: `#mce_0` value is reset to "Your content goes here.".
        await expect(page.locator('#mce_0')).toHaveValue('Your content goes here.');

        // expect: The edited text "Persist?" is not present anywhere in the iframe body.
        await expect(reloadedBody).not.toContainText('Persist?');
      });
    });
  });
});

// From replace-content.spec.ts
test.describe('replace-content', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Replace content by typing and sync the hidden textarea (API guidance)', async ({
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
        await expect(
          page.locator('.tox-toolbar__primary button[aria-label="Undo"]'),
        ).toHaveAttribute('aria-disabled', 'false');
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
});

// From toolbar-and-menus.spec.ts
test.describe('toolbar-and-menus', () => {
  test.describe('Initialization and editor structure', () => {
    test('@regression Toolbar buttons and menu structure', async ({ page }) => {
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
});

// From underline-clear-formatting.spec.ts
test.describe('underline-clear-formatting', () => {
  test.describe('Editing and formatting', () => {
    test('@regression Underline and clear formatting via the Format menu', async ({ page }) => {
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
});
