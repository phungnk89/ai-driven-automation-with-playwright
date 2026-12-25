// spec: specs/frames.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From direct-frame-urls.spec.ts
test.describe('direct-frame-urls', () => {
  test.describe('Nested frames', () => {
    test('@regression Frame endpoints render standalone when opened directly', async ({ page }) => {
      const bodyText = async () => (await page.locator('body').innerText()).trim();

      await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_middle.', async () => {
        await page.goto('/frame_middle');

        // expect: URL ends with /frame_middle, page title is '' and page.frames() has length 1.
        await expect(page).toHaveURL(/\/frame_middle$/);
        await expect(page).toHaveTitle('');
        expect(page.frames()).toHaveLength(1);

        // expect: Body text (trimmed) is 'MIDDLE' and #content text is 'MIDDLE'.
        expect(await bodyText()).toBe('MIDDLE');
        await expect(page.locator('#content')).toHaveText('MIDDLE');

        // expect: No headings and no links are present.
        await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
        await expect(page.locator('a')).toHaveCount(0);
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_bottom.', async () => {
        await page.goto('/frame_bottom');

        // expect: Body text (trimmed) is 'BOTTOM' and page.frames() has length 1.
        expect(await bodyText()).toBe('BOTTOM');
        expect(page.frames()).toHaveLength(1);
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/frame_left, then to https://the-internet.herokuapp.com/frame_...', async () => {
        await page.goto('/frame_left');

        // expect: /frame_left body text (trimmed) is 'LEFT'.
        expect(await bodyText()).toBe('LEFT');

        await page.goto('/frame_right');

        // expect: /frame_right body text (trimmed) is 'RIGHT'.
        expect(await bodyText()).toBe('RIGHT');
      });
    });
  });
});

// From hub-initial-state.spec.ts
test.describe('hub-initial-state', () => {
  test.describe('Frames hub and navigation', () => {
    test('@regression Frames hub initial state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/frames.', async () => {
        await page.goto('/frames');

        // expect: Page title is 'The Internet' and URL ends with /frames.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL(/\/frames$/);

        // expect: Heading level 3 'Frames' is visible inside #content.
        const content = page.locator('#content');
        await expect(content.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();

        // expect: #content contains exactly two links in order: 'Nested Frames' with href '/nested_frames' and 'iFrame' with href '/iframe'.
        const links = content.locator('a');
        await expect(links).toHaveCount(2);
        expect(
          await links.evaluateAll((els) =>
            els.map((el) => ({ text: el.textContent?.trim(), href: el.getAttribute('href') })),
          ),
        ).toEqual([
          { text: 'Nested Frames', href: '/nested_frames' },
          { text: 'iFrame', href: '/iframe' },
        ]);

        // expect: #flash-messages is empty.
        await expect(page.locator('#flash-messages')).toHaveText('');
        await expect(page.locator('#flash')).toHaveCount(0);
      });

      await test.step('Inspect the document and frame inventory.', async () => {
        // expect: The page contains no iframe or frame elements.
        await expect(page.locator('iframe, frame')).toHaveCount(0);

        // expect: page.frames() has length 1 (only the main frame).
        expect(page.frames()).toHaveLength(1);
        expect(page.frames()[0]).toBe(page.mainFrame());

        // expect: 'Skip to content' links to '#content', the home link has aria-label 'The Internet: home', and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeVisible();
        await expect(skipLink).toHaveAttribute('href', '#content');
        const homeLink = page.locator('a.home-link');
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
        await expect(homeLink).toHaveAttribute('href', '/');
        const footer = page.locator('#page-footer');
        await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From hub-navigation.spec.ts
test.describe('hub-navigation', () => {
  test.describe('Frames hub and navigation', () => {
    test('@regression Hub links navigate to Nested Frames and iFrame and Back returns', async ({
      page,
    }) => {
      await test.step("Navigate to /frames and click the 'Nested Frames' link.", async () => {
        await page.goto('/frames');
        await page.getByRole('link', { name: 'Nested Frames' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/nested_frames.
        await expect(page).toHaveURL('/nested_frames');

        // expect: page.frames() reports six frames: main ('', /nested_frames), frame-top (/frame_top), frame-bottom (/frame_bottom), frame-left (/frame_left), frame-middle (/frame_middle) and frame-right (/frame_right).
        await expect
          .poll(() => page.frames().map((frame) => frame.name()), { timeout: 5000 })
          .toEqual(['', 'frame-top', 'frame-bottom', 'frame-left', 'frame-middle', 'frame-right']);
        expect(page.frames().map((frame) => frame.url())).toEqual([
          fullUrl('/nested_frames'),
          fullUrl('/frame_top'),
          fullUrl('/frame_bottom'),
          fullUrl('/frame_left'),
          fullUrl('/frame_middle'),
          fullUrl('/frame_right'),
        ]);
      });

      await test.step('Go back with page.goBack().', async () => {
        await page.goBack();

        // expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible.
        await expect(page).toHaveURL('/frames');
        await expect(page.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();
      });

      await test.step("Click the 'iFrame' link.", async () => {
        await page.getByRole('link', { name: 'iFrame', exact: true }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/iframe.
        await expect(page).toHaveURL('/iframe');

        // expect: Heading level 3 'An iFrame containing the TinyMCE WYSIWYG Editor' is visible.
        await expect(
          page.getByRole('heading', {
            name: 'An iFrame containing the TinyMCE WYSIWYG Editor',
            level: 3,
          }),
        ).toBeVisible();

        // expect: page.frames() reports two frames: the main /iframe document and the editor frame named 'mce_0_ifr'.
        await expect
          .poll(() => page.frames().map((frame) => frame.name()), { timeout: 10000 })
          .toEqual(['', 'mce_0_ifr']);
        expect(page.frames().map((frame) => frame.url())).toEqual([
          fullUrl('/iframe'),
          'about:srcdoc',
        ]);
      });

      await test.step('Go back with page.goBack().', async () => {
        await page.goBack();

        // expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible again.
        await expect(page).toHaveURL('/frames');
        await expect(page.getByRole('heading', { name: 'Frames', level: 3 })).toBeVisible();
      });
    });
  });
});

// From iframe-edit-content.spec.ts
test.describe('iframe-edit-content', () => {
  test.describe('iFrame and TinyMCE editor', () => {
    test('@regression Editing content inside the editor iframe via frameLocator', async ({
      page,
    }) => {
      let editorBody: import('@playwright/test').Locator;

      await test.step("Navigate to /iframe and wait for the editor body to show 'Your content goes here.'.", async () => {
        await page.goto('/iframe');
        editorBody = page.frameLocator('iframe').locator('body');
        await expect(editorBody).toHaveText('Your content goes here.');

        // expect: The editor body inside the iframe is visible and contains '<p>Your content goes here.</p>'.
        await expect(editorBody).toBeVisible();
        expect(await editorBody.evaluate((el) => el.innerHTML)).toBe(
          '<p>Your content goes here.</p>',
        );
      });

      await test.step("Use the frame locator for the iframe to fill its body with 'Filled by Playwright'.", async () => {
        await editorBody.fill('Filled by Playwright');

        // expect: The editor body innerText becomes 'Filled by Playwright'.
        await expect(editorBody).toHaveText('Filled by Playwright');

        // expect: The editor body innerHTML becomes '<p>Filled by Playwright</p>'.
        await expect
          .poll(() => editorBody.evaluate((el) => el.innerHTML))
          .toBe('<p>Filled by Playwright</p>');

        // expect: tinymce.get('mce_0').getContent() returns '<p>Filled by Playwright</p>'.
        await expect
          .poll(() =>
            page.evaluate(() => {
              const tinymce = (
                window as unknown as {
                  tinymce?: { get: (id: string) => { getContent: () => string } };
                }
              ).tinymce;
              return tinymce ? tinymce.get('mce_0').getContent() : '';
            }),
          )
          .toBe('<p>Filled by Playwright</p>');

        // expect: page.frame({ name: 'mce_0_ifr' }).locator('body').innerHTML() returns '<p>Filled by Playwright</p>'.
        const editorFrame = page.frame({ name: 'mce_0_ifr' });
        expect(editorFrame).not.toBeNull();
        expect((await editorFrame!.locator('body').innerHTML()).trim()).toBe(
          '<p>Filled by Playwright</p>',
        );
      });

      await test.step('Check the hidden textarea and URL after editing.', async () => {
        // expect: textarea#mce_0 value remains the original 'Your content goes here.' (the textarea is not synced during editing).
        await expect(page.locator('textarea#mce_0')).toHaveValue('Your content goes here.');

        // expect: URL remains https://the-internet.herokuapp.com/iframe and #flash-messages is still empty.
        await expect(page).toHaveURL('/iframe');
        await expect(page.locator('#flash-messages')).toHaveText('');
      });
    });
  });
});

// From iframe-initial-state.spec.ts
test.describe('iframe-initial-state', () => {
  test.describe('iFrame and TinyMCE editor', () => {
    test('@regression iFrame page loads TinyMCE inside iframe#mce_0_ifr', async ({ page }) => {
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
});

// From iframe-reload-reset.spec.ts
test.describe('iframe-reload-reset', () => {
  test.describe('iFrame and TinyMCE editor', () => {
    test('@regression Reloading the iFrame page resets the editor content', async ({ page }) => {
      let editorBody: import('@playwright/test').Locator;

      await test.step("Navigate to /iframe, wait for the editor, fill the editor body inside the iframe with 'Filled by Playwright' and veri...", async () => {
        await page.goto('/iframe');
        editorBody = page.frameLocator('iframe').locator('body');
        await expect(editorBody).toHaveText('Your content goes here.');
        await editorBody.fill('Filled by Playwright');

        // expect: Editor body innerText is 'Filled by Playwright' and innerHTML is '<p>Filled by Playwright</p>'.
        await expect(editorBody).toHaveText('Filled by Playwright');
        await expect
          .poll(() => editorBody.evaluate((el) => el.innerHTML))
          .toBe('<p>Filled by Playwright</p>');
      });

      await test.step('Reload the page (page.reload()) and wait for the editor to initialize again.', async () => {
        await page.reload();
        await expect(editorBody).toHaveText('Your content goes here.');

        // expect: page.frames() has length 2 and the iframe name is still 'mce_0_ifr'.
        await expect
          .poll(() => page.frames().map((frame) => frame.name()), { timeout: 10000 })
          .toEqual(['', 'mce_0_ifr']);

        // expect: There is still exactly one iframe (#mce_0_ifr).
        await expect(page.locator('iframe')).toHaveCount(1);
        await expect(page.locator('iframe#mce_0_ifr')).toHaveCount(1);

        // expect: The editor body innerText is restored to 'Your content goes here.' and innerHTML to '<p>Your content goes here.</p>'.
        await expect(editorBody).toHaveText('Your content goes here.');
        await expect
          .poll(() => editorBody.evaluate((el) => el.innerHTML))
          .toBe('<p>Your content goes here.</p>');
      });
    });
  });
});

// From nested-frame-locators.spec.ts
test.describe('nested-frame-locators', () => {
  test.describe('Nested frames', () => {
    test('@regression Reaching nested frames with frame locators', async ({ page }) => {
      let topFrame: import('@playwright/test').FrameLocator;

      await test.step('Navigate to /nested_frames and wait for the frames to load.', async () => {
        await page.goto('/nested_frames');
        await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

        // expect: The top-level frame named 'frame-top' is reachable through page.frameLocator('frame[name="frame-top"]').
        topFrame = page.frameLocator('frame[name="frame-top"]');
        await expect(topFrame.locator('frame')).toHaveCount(3);
        await expect(topFrame.locator('frameset')).toHaveAttribute('cols', '33%,33%,33%');
      });

      await test.step('Locate the nested child frames through frameLocator chains.', async () => {
        // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content') has text 'MIDDLE'.
        await expect(
          topFrame.frameLocator('frame[name="frame-middle"]').locator('#content'),
        ).toHaveText('MIDDLE');

        // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body') has text 'LEFT'.
        await expect(topFrame.frameLocator('frame[name="frame-left"]').locator('body')).toHaveText(
          'LEFT',
        );

        // expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body') has text 'RIGHT'.
        await expect(topFrame.frameLocator('frame[name="frame-right"]').locator('body')).toHaveText(
          'RIGHT',
        );

        // expect: page.frameLocator('frame[name="frame-bottom"]').locator('body') has text 'BOTTOM'.
        await expect(page.frameLocator('frame[name="frame-bottom"]').locator('body')).toHaveText(
          'BOTTOM',
        );
      });
    });
  });
});

// From nested-read-by-name.spec.ts
test.describe('nested-read-by-name', () => {
  test.describe('Nested frames', () => {
    test("@regression Reading each nested frame's content by frame name", async ({ page }) => {
      let left: import('@playwright/test').Frame | null;
      let middle: import('@playwright/test').Frame;

      await test.step('Navigate to /nested_frames and wait for the frameset and child frames to load.', async () => {
        await page.goto('/nested_frames');
        await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

        // expect: page.frame({ name: 'frame-left' }) is available.
        left = page.frame({ name: 'frame-left' });
        expect(left).not.toBeNull();
      });

      await test.step('Read the body text of the left, middle, right and bottom frames.', async () => {
        middle = page.frame({ name: 'frame-middle' })!;
        const right = page.frame({ name: 'frame-right' })!;
        const bottom = page.frame({ name: 'frame-bottom' })!;

        // expect: frame-left body text (trimmed) is 'LEFT'.
        expect((await left!.locator('body').innerText()).trim()).toBe('LEFT');

        // expect: frame-middle #content text is 'MIDDLE' and its body HTML is '<div id="content">MIDDLE</div>'.
        await expect(middle.locator('#content')).toHaveText('MIDDLE');
        expect((await middle.locator('body').innerHTML()).trim()).toBe(
          '<div id="content">MIDDLE</div>',
        );

        // expect: frame-right body text is 'RIGHT'.
        expect((await right.locator('body').innerText()).trim()).toBe('RIGHT');

        // expect: frame-bottom body text is 'BOTTOM'.
        expect((await bottom.locator('body').innerText()).trim()).toBe('BOTTOM');
      });

      await test.step('Confirm the frames are same-origin from the main document.', async () => {
        // expect: Evaluating document.querySelector('frame[name=frame-top]').contentDocument.querySelector('frame[name=frame-middle]').contentDocument.getElementById('content').textContent in the main frame returns 'MIDDLE'.
        const content = await page.evaluate(() => {
          const top = document.querySelector('frame[name=frame-top]') as HTMLFrameElement;
          const middle = top.contentDocument!.querySelector(
            'frame[name=frame-middle]',
          ) as HTMLFrameElement;
          return (middle.contentDocument!.getElementById('content') as HTMLElement).textContent;
        });
        expect(content).toBe('MIDDLE');
      });
    });
  });
});

// From nested-structure.spec.ts
test.describe('nested-structure', () => {
  test.describe('Nested frames', () => {
    test('@regression Nested frameset structure and frame inventory', async ({ page }) => {
      let topFrame: import('@playwright/test').Frame | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/nested_frames and wait for the frames to load.', async () => {
        await page.goto('/nested_frames');
        await expect.poll(() => page.frames().length, { timeout: 5000 }).toBe(6);

        // expect: Page title is '' (empty) and URL ends with /nested_frames.
        await expect(page).toHaveTitle('');
        await expect(page).toHaveURL(/\/nested_frames$/);

        // expect: The main document contains a frameset with rows '50%,50%' and document.body.tagName is 'FRAMESET'.
        const mainStructure = await page.evaluate(() => ({
          bodyTag: document.body.tagName,
          rows: document.querySelector('frameset')?.getAttribute('rows'),
          frames: Array.from(document.querySelectorAll('frameset > frame')).map((frame) => ({
            name: frame.getAttribute('name'),
            src: frame.getAttribute('src'),
            scrolling: frame.getAttribute('scrolling'),
          })),
          windowFrames: window.frames.length,
        }));
        expect(mainStructure.bodyTag).toBe('FRAMESET');
        expect(mainStructure.rows).toBe('50%,50%');

        // expect: The main frameset has exactly two frame children: frame-top with src '/frame_top' and scrolling 'no', and frame-bottom with src '/frame_bottom' and scrolling 'no'.
        expect(mainStructure.frames).toEqual([
          { name: 'frame-top', src: '/frame_top', scrolling: 'no' },
          { name: 'frame-bottom', src: '/frame_bottom', scrolling: 'no' },
        ]);

        // expect: window.frames.length in the main document is 2.
        expect(mainStructure.windowFrames).toBe(2);
      });

      await test.step("Inspect the top frame's document.", async () => {
        topFrame = page.frame({ name: 'frame-top' });
        expect(topFrame).not.toBeNull();
        const topStructure = await topFrame!.evaluate(() => ({
          bodyTag: document.body.tagName,
          cols: document.querySelector('frameset')?.getAttribute('cols'),
          frames: Array.from(document.querySelectorAll('frameset > frame')).map((frame) => ({
            name: frame.getAttribute('name'),
            src: frame.getAttribute('src'),
          })),
        }));

        // expect: frame-top's document contains a frameset with cols '33%,33%,33%' and three frame children in order: frame-left (/frame_left), frame-middle (/frame_middle), frame-right (/frame_right).
        expect(topStructure.bodyTag).toBe('FRAMESET');
        expect(topStructure.cols).toBe('33%,33%,33%');
        expect(topStructure.frames).toEqual([
          { name: 'frame-left', src: '/frame_left' },
          { name: 'frame-middle', src: '/frame_middle' },
          { name: 'frame-right', src: '/frame_right' },
        ]);

        // expect: page.frame({ name: 'frame-top' }).locator('frame').count() is 3.
        await expect(page.frame({ name: 'frame-top' })!.locator('frame')).toHaveCount(3);
      });

      await test.step("Inspect Playwright's frame list.", async () => {
        // expect: page.frames() has length 6 in order: '', 'frame-top', 'frame-bottom', 'frame-left', 'frame-middle', 'frame-right'.
        const frames = page.frames();
        expect(frames.map((frame) => frame.name())).toEqual([
          '',
          'frame-top',
          'frame-bottom',
          'frame-left',
          'frame-middle',
          'frame-right',
        ]);

        // expect: frame-top and frame-bottom have the main frame as parent; frame-left, frame-middle and frame-right have frame-top as parent.
        const mainFrame = page.mainFrame();
        const bottomFrame = page.frame({ name: 'frame-bottom' })!;
        const leftFrame = page.frame({ name: 'frame-left' })!;
        const middleFrame = page.frame({ name: 'frame-middle' })!;
        const rightFrame = page.frame({ name: 'frame-right' })!;
        expect(topFrame!.parentFrame()).toBe(mainFrame);
        expect(bottomFrame.parentFrame()).toBe(mainFrame);
        expect(leftFrame.parentFrame()).toBe(topFrame);
        expect(middleFrame.parentFrame()).toBe(topFrame);
        expect(rightFrame.parentFrame()).toBe(topFrame);

        // expect: URLs are /nested_frames (main), /frame_top, /frame_bottom, /frame_left, /frame_middle and /frame_right respectively.
        expect(frames.map((frame) => frame.url())).toEqual([
          fullUrl('/nested_frames'),
          fullUrl('/frame_top'),
          fullUrl('/frame_bottom'),
          fullUrl('/frame_left'),
          fullUrl('/frame_middle'),
          fullUrl('/frame_right'),
        ]);

        // expect: Neither the main frameset document nor frame-top's frameset document exposes readable body text (locating 'body' and reading innerText times out).
        await expect(page.locator('body').innerText({ timeout: 1000 })).rejects.toThrow();
        await expect(topFrame!.locator('body').innerText({ timeout: 1000 })).rejects.toThrow();
      });
    });
  });
});
