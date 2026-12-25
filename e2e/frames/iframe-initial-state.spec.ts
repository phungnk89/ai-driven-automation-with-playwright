// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('iFrame and TinyMCE editor', () => {
  test('iFrame page loads TinyMCE inside iframe#mce_0_ifr', async ({ page }) => {
    let tinymceState: {
      major: string;
      minor: string;
      version: string;
      activeEditorId: string;
      content: string;
    };

    await test.step('Navigate to https://the-internet.herokuapp.com/iframe and wait for the editor to initialize.', async () => {
      await page.goto('/iframe');

      // expect: Page title is 'The Internet' and heading level 3 'An iFrame containing the TinyMCE WYSIWYG Editor' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(
        page.getByRole('heading', {
          name: 'An iFrame containing the TinyMCE WYSIWYG Editor',
          level: 3,
        }),
      ).toBeVisible();

      // expect: Exactly one iframe exists in the page: #mce_0_ifr with title 'Rich Text Area', no src attribute and frame name 'mce_0_ifr'.
      const iframe = page.locator('iframe');
      await expect(iframe).toHaveCount(1);
      await expect(iframe).toHaveAttribute('id', 'mce_0_ifr');
      await expect(iframe).toHaveAttribute('title', 'Rich Text Area');
      expect(await iframe.evaluate((el) => el.getAttribute('src'))).toBeNull();

      // expect: page.frames() has length 2: the main /iframe document and the editor frame whose URL is 'about:srcdoc'.
      await expect
        .poll(() => page.frames().map((frame) => frame.name()), { timeout: 10000 })
        .toEqual(['', 'mce_0_ifr']);
      expect(page.frames().map((frame) => frame.url())).toEqual([
        fullUrl('/iframe'),
        'about:srcdoc',
      ]);

      // expect: #flash-messages is empty.
      await expect(page.locator('#flash-messages')).toHaveText('');
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Inspect the hidden textarea and the visible editor chrome.', async () => {
      const textarea = page.locator('textarea#mce_0');

      // expect: textarea#mce_0 has value 'Your content goes here.', computed display 'none' and aria-hidden='true'.
      await expect(textarea).toHaveValue('Your content goes here.');
      expect(await textarea.evaluate((el) => getComputedStyle(el).display)).toBe('none');
      await expect(textarea).toHaveAttribute('aria-hidden', 'true');

      // expect: window.tinymce is defined, tinymce.majorVersion is '6', tinymce.minorVersion is '8.6' (version string '6.8.6') and tinymce.activeEditor.id is 'mce_0'.
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const tinymce = (window as unknown as { tinymce?: { activeEditor?: unknown } })
                .tinymce;
              return Boolean(tinymce && tinymce.activeEditor);
            }),
          { timeout: 10000 },
        )
        .toBe(true);
      tinymceState = await page.evaluate(() => {
        const tinymce = (
          window as unknown as {
            tinymce: {
              majorVersion: string;
              minorVersion: string;
              activeEditor: { id: string };
              get: (id: string) => { getContent: () => string };
            };
          }
        ).tinymce;
        return {
          major: tinymce.majorVersion,
          minor: tinymce.minorVersion,
          version: tinymce.majorVersion + '.' + tinymce.minorVersion,
          activeEditorId: tinymce.activeEditor.id,
          content: tinymce.get('mce_0').getContent(),
        };
      });
      expect(tinymceState.major).toBe('6');
      expect(tinymceState.minor).toBe('8.6');
      expect(tinymceState.version).toBe('6.8.6');
      expect(tinymceState.activeEditorId).toBe('mce_0');

      // expect: The menubar shows 'File', 'Edit', 'View', 'Insert' and 'Format' and the status bar shows 'P'.
      const menubarLabels = await page
        .locator('.tox-menubar button')
        .evaluateAll((els) =>
          els.map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim()),
        );
      expect(menubarLabels).toEqual(['File', 'Edit', 'View', 'Insert', 'Format']);
      const statusText = (await page.locator('.tox-statusbar').innerText()).trim();
      expect(statusText.toLowerCase()).toBe('p');
    });

    await test.step('Inspect the content inside the editor iframe.', async () => {
      const editorBody = page.frameLocator('iframe').locator('body');
      await expect(editorBody).toBeVisible();

      // expect: page.frameLocator('iframe').locator('body') has id 'tinymce', contenteditable='true' and aria-label 'Rich Text Area. Press ALT-0 for help.'.
      await expect(editorBody).toHaveAttribute('id', 'tinymce');
      await expect(editorBody).toHaveAttribute('contenteditable', 'true');
      await expect(editorBody).toHaveAttribute(
        'aria-label',
        'Rich Text Area. Press ALT-0 for help.',
      );

      // expect: Editor body innerText is 'Your content goes here.' and innerHTML is '<p>Your content goes here.</p>'.
      await expect(editorBody).toHaveText('Your content goes here.');
      expect(await editorBody.evaluate((el) => el.innerHTML)).toBe(
        '<p>Your content goes here.</p>',
      );

      // expect: tinymce.get('mce_0').getContent() returns '<p>Your content goes here.</p>'.
      expect(tinymceState.content).toBe('<p>Your content goes here.</p>');
    });
  });
});
