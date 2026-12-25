// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From frame-endpoint.spec.ts
test.describe('frame-endpoint', () => {
  test.describe('Frame endpoint and edge cases', () => {
    test('@regression Frame endpoint renders a standalone page', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced/frame?name=alpha.', async () => {
        const response = await page.goto('/iframes_advanced/frame?name=alpha');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: The page title is 'Frame: alpha'.
        await expect(page).toHaveTitle('Frame: alpha');

        // expect: The page contains H4#frame-title 'Frame: alpha' and button#send-message 'Send a message to the page'.
        await expect(page.locator('h4#frame-title')).toHaveText('Frame: alpha');
        await expect(page.getByRole('heading', { level: 4, name: 'Frame: alpha' })).toBeVisible();
        await expect(page.locator('button#send-message')).toHaveText('Send a message to the page');
        await expect(
          page.getByRole('button', { name: 'Send a message to the page' }),
        ).toBeVisible();

        // expect: The standalone page has no links.
        await expect(page.locator('a')).toHaveCount(0);
      });

      await test.step("Click the 'Send a message to the page' button.", async () => {
        let navigations = 0;
        page.on('framenavigated', (frame) => {
          if (frame === page.mainFrame()) navigations++;
        });
        await page.locator('button#send-message').click();

        // expect: The button text changes to 'Message sent'.
        await expect(page.locator('button#send-message')).toHaveText('Message sent');

        // expect: The URL remains /iframes_advanced/frame?name=alpha and no navigation occurs.
        await expect(page).toHaveURL('/iframes_advanced/frame?name=alpha');
        expect(navigations).toBe(0);
      });
    });
  });
});

// From frame-name-validation.spec.ts
test.describe('frame-name-validation', () => {
  test.describe('Frame endpoint and edge cases', () => {
    test('@regression Frame name validation falls back to plain', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced/frame?name=alpha and to /iframes_advanced/frame (no query string).', async () => {
        await page.goto('/iframes_advanced/frame?name=alpha');
        // expect: The 'alpha' URL renders title 'Frame: alpha'.
        await expect(page).toHaveTitle('Frame: alpha');

        const plainResponse = await page.goto('/iframes_advanced/frame');
        // expect: The URL without a name parameter renders title 'Frame: plain' with H4 'Frame: plain' and a message from 'plain'.
        await expect(page).toHaveTitle('Frame: plain');
        await expect(page.locator('h4#frame-title')).toHaveText('Frame: plain');
        expect(plainResponse?.status()).toBe(200);

        await page.evaluate(() => {
          window.__messages = [];
          window.addEventListener('message', (event) => window.__messages!.push(event.data));
        });
        await page.locator('button#send-message').click();
        await expect(page.locator('button#send-message')).toHaveText('Message sent');
        await expect.poll(() => page.evaluate(() => window.__messages!.length)).toBeGreaterThan(0);
        expect(await page.evaluate(() => window.__messages![0])).toEqual({
          from: 'plain',
          text: 'hello',
        });
      });

      await test.step("Try the names 'Alpha', 'alpha-1', 'alpha_1', '123', 'alpha beta', '<b>x</b>' and 21 lowercase letters.", async () => {
        const invalidNames = [
          'Alpha',
          'alpha-1',
          'alpha_1',
          '123',
          'alpha beta',
          '<b>x</b>',
          'a'.repeat(21),
        ];
        for (const name of invalidNames) {
          await page.goto(`/iframes_advanced/frame?name=${encodeURIComponent(name)}`);
          // expect: Every one of these renders 'Frame: plain'.
          await expect(page).toHaveTitle('Frame: plain');
          await expect(page.locator('h4#frame-title')).toHaveText('Frame: plain');
          // expect: The heading and title never echo the rejected input.
          const visibleText = await page.locator('body').innerText();
          expect(visibleText).not.toContain(name);
        }
      });

      await test.step('Try a name made of 20 lowercase letters and a name made of 1 lowercase letter.', async () => {
        for (const name of ['a'.repeat(20), 'a']) {
          await page.goto(`/iframes_advanced/frame?name=${encodeURIComponent(name)}`);
          // expect: Both names are accepted and echoed in the title and H4 ('Frame: <name>').
          await expect(page).toHaveTitle(`Frame: ${name}`);
          await expect(page.locator('h4#frame-title')).toHaveText(`Frame: ${name}`);
        }
        // expect: This confirms the accepted pattern is 1 to 20 lowercase ASCII letters.
        await page.goto(`/iframes_advanced/frame?name=${'b'.repeat(20)}`);
        await expect(page).toHaveTitle('Frame: ' + 'b'.repeat(20));
      });
    });
  });
});

// From message-edge-cases.spec.ts
test.describe('message-edge-cases', () => {
  test.describe('postMessage communication', () => {
    test('@regression Message listener handles unknown and malformed messages', async ({
      page,
    }) => {
      await test.step("Navigate to /iframes_advanced and post { from: 'custom', text: 'payload' } to the page window.", async () => {
        await page.goto('/iframes_advanced');
        await page.evaluate(() => window.postMessage({ from: 'custom', text: 'payload' }, '*'));

        // expect: #message-log becomes 'Message from the custom frame: payload'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the custom frame: payload',
        );
      });

      await test.step("Post a message without a from field, such as { text: 'hi' }.", async () => {
        await page.evaluate(() => window.postMessage({ text: 'hi' }, '*'));
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: malformed messages must be ignored
        await page.waitForTimeout(200);

        // expect: #message-log keeps its previous value and is not changed to an 'undefined' message.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the custom frame: payload',
        );
      });

      await test.step("Post { from: 'test' } with no text field.", async () => {
        await page.evaluate(() => window.postMessage({ from: 'test' }, '*'));

        // expect: #message-log becomes 'Message from the test frame: undefined'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the test frame: undefined',
        );

        // expect: No exception is thrown.
        expect(await page.evaluate(() => document.querySelector('#message-log')?.textContent)).toBe(
          'Message from the test frame: undefined',
        );
      });

      await test.step("Post the plain string 'plain string' and then null.", async () => {
        await page.evaluate(() => {
          window.postMessage('plain string', '*');
          window.postMessage(null, '*');
        });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: malformed messages must be ignored
        await page.waitForTimeout(200);

        // expect: #message-log keeps the value 'Message from the test frame: undefined'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the test frame: undefined',
        );

        // expect: Non-object and null payloads are ignored.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the test frame: undefined',
        );
      });
    });
  });
});

// From page-structure.spec.ts
test.describe('page-structure', () => {
  test.describe('Page and frame structure', () => {
    test('@regression Initial page structure and iframe inventory', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced.', async () => {
        await page.goto('/iframes_advanced');

        // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/iframes_advanced.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL('/iframes_advanced');

        // expect: The content has an H3 'Advanced Iframes' and exactly three H4 headings: 'Sandboxed iframe (acts like cross-origin)', 'srcdoc iframe' and 'Iframe inside shadow DOM'.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Advanced Iframes' }),
        ).toBeVisible();
        const h4s = page.locator('h4');
        await expect(h4s).toHaveCount(3);
        await expect(h4s).toHaveText([
          'Sandboxed iframe (acts like cross-origin)',
          'srcdoc iframe',
          'Iframe inside shadow DOM',
        ]);

        // expect: The light DOM contains exactly two iframe elements: #sandboxed-frame and #srcdoc-frame.
        const lightIframeIds = await page.evaluate(() =>
          [...document.querySelectorAll('iframe')].map((el) => el.id),
        );
        expect(lightIframeIds).toHaveLength(2);
        expect(lightIframeIds).toEqual(['sandboxed-frame', 'srcdoc-frame']);
      });

      await test.step('Inspect the sandboxed and srcdoc iframes.', async () => {
        const sandboxed = page.locator('#sandboxed-frame');

        // expect: #sandboxed-frame has src '/iframes_advanced/frame?name=sandboxed', sandbox 'allow-scripts', width 400 and height 120.
        await expect(sandboxed).toHaveAttribute('src', '/iframes_advanced/frame?name=sandboxed');
        await expect(sandboxed).toHaveAttribute('sandbox', 'allow-scripts');
        await expect(sandboxed).toHaveAttribute('width', '400');
        await expect(sandboxed).toHaveAttribute('height', '120');

        // expect: #sandboxed-frame has no title attribute.
        expect(await sandboxed.evaluate((el) => el.getAttribute('title'))).toBeNull();

        const srcdoc = page.locator('#srcdoc-frame');
        // expect: #srcdoc-frame has no src attribute and its srcdoc attribute contains 'Hello from srcdoc' and the placeholder 'Type here'.
        const srcdocInfo = await srcdoc.evaluate((el) => ({
          src: el.getAttribute('src'),
          srcdoc: el.getAttribute('srcdoc') ?? '',
        }));
        expect(srcdocInfo.src).toBeNull();
        expect(srcdocInfo.srcdoc).toContain('Hello from srcdoc');
        expect(srcdocInfo.srcdoc).toContain('Type here');

        // expect: #parent-access reads 'The page can't read the sandboxed frame' and #message-log reads 'No message yet'.
        await expect(page.locator('#parent-access')).toHaveText(
          "The page can't read the sandboxed frame",
        );
        await expect(page.locator('#message-log')).toHaveText('No message yet');
      });

      await test.step('Inspect the frame-host custom element and the frame count.', async () => {
        const hostInfo = await page.evaluate(() => {
          const host = document.querySelector('frame-host#frame-host') as HTMLElement | null;
          const shadow = host?.shadowRoot ?? null;
          const shadowIframe = shadow?.querySelector('iframe#shadow-frame');
          return {
            exists: !!host,
            mode: shadow?.mode ?? null,
            shadowIframeSrc: shadowIframe?.getAttribute('src') ?? null,
            lightIframeCount: document.querySelectorAll('iframe').length,
            windowFramesLength: window.frames.length,
          };
        });

        // expect: frame-host#frame-host exists with an open shadow root (host.shadowRoot.mode is 'open').
        expect(hostInfo.exists).toBe(true);
        expect(hostInfo.mode).toBe('open');

        // expect: The shadow root contains iframe#shadow-frame with src '/iframes_advanced/frame?name=shadow'.
        expect(hostInfo.shadowIframeSrc).toBe('/iframes_advanced/frame?name=shadow');

        // expect: document.querySelectorAll('iframe') returns only the two light-DOM iframes, and window.frames.length is 2.
        expect(hostInfo.lightIframeCount).toBe(2);
        expect(hostInfo.windowFramesLength).toBe(2);

        // expect: Playwright page.frames() returns 4 frames (main plus three iframes).
        await expect.poll(() => page.frames().length).toBe(4);
      });
    });
  });
});

// From sandboxed-cross-origin.spec.ts
test.describe('sandboxed-cross-origin', () => {
  test.describe('Page and frame structure', () => {
    test('@regression Sandboxed iframe is cross-origin to the page', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced and read the sandboxed iframe document from the parent page.', async () => {
        await page.goto('/iframes_advanced');
        const parentView = await page.evaluate(() => {
          const frame = document.querySelector('#sandboxed-frame') as HTMLIFrameElement;
          return {
            contentDocument: frame.contentDocument,
            canQueryFrame: !!frame.contentDocument?.querySelector('h4'),
            parentAccess: document.querySelector('#parent-access')?.textContent,
          };
        });

        // expect: #sandboxed-frame.contentDocument is null.
        expect(parentView.contentDocument).toBeNull();

        // expect: #parent-access text is exactly 'The page can't read the sandboxed frame'.
        expect(parentView.parentAccess).toBe("The page can't read the sandboxed frame");

        // expect: The parent cannot query any element inside the sandboxed frame.
        expect(parentView.canQueryFrame).toBe(false);
      });

      await test.step('Use a Playwright frame locator for #sandboxed-frame.', async () => {
        const frame = page.frameLocator('#sandboxed-frame');

        // expect: The frame shows heading level 4 'Frame: sandboxed'.
        await expect(
          frame.getByRole('heading', { level: 4, name: 'Frame: sandboxed' }),
        ).toBeVisible();

        // expect: The frame shows a button 'Send a message to the page'.
        const button = frame.getByRole('button', { name: 'Send a message to the page' });
        await expect(button).toBeVisible();

        // expect: The frame is still interactive through Playwright even though the parent cannot read it.
        await expect(button).toBeEnabled();
      });
    });
  });
});

// From sandboxed-message.spec.ts
test.describe('sandboxed-message', () => {
  test.describe('postMessage communication', () => {
    test('@regression Sandboxed frame sends a message to the page', async ({ page }) => {
      let frame: import('@playwright/test').FrameLocator;

      await test.step("Navigate to /iframes_advanced and click the 'Send a message to the page' button inside #sandboxed-frame.", async () => {
        await page.goto('/iframes_advanced');
        frame = page.frameLocator('#sandboxed-frame');
        await frame.getByRole('button', { name: 'Send a message to the page' }).click();

        // expect: #message-log text becomes 'Message from the sandboxed frame: hello'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the sandboxed frame: hello',
        );

        // expect: The button inside the frame changes to 'Message sent'.
        await expect(frame.getByRole('button', { name: 'Message sent' })).toBeVisible();

        // expect: #parent-access still reads 'The page can't read the sandboxed frame'.
        await expect(page.locator('#parent-access')).toHaveText(
          "The page can't read the sandboxed frame",
        );

        // expect: The top-level URL remains /iframes_advanced.
        await expect(page).toHaveURL('/iframes_advanced');
      });

      await test.step('Click the same frame button a second time.', async () => {
        await frame.getByRole('button', { name: 'Message sent' }).click();

        // expect: #message-log remains 'Message from the sandboxed frame: hello'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the sandboxed frame: hello',
        );

        // expect: The frame button still reads 'Message sent' and no error is thrown.
        await expect(frame.getByRole('button', { name: 'Message sent' })).toBeVisible();
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the sandboxed frame: hello',
        );
      });
    });
  });
});

// From shadow-dom-frame.spec.ts
test.describe('shadow-dom-frame', () => {
  test.describe('Page and frame structure', () => {
    test('@regression Iframe inside shadow DOM is reachable only through the host', async ({
      page,
    }) => {
      let domInfo: {
        queryLight: Element | null;
        shadowFrameExists: boolean;
        shadowFrameSrc: string | null;
        lightIframeIds: string[];
      };

      await test.step('Navigate to /iframes_advanced and try to locate #shadow-frame from the page document.', async () => {
        await page.goto('/iframes_advanced');
        domInfo = await page.evaluate(() => {
          const host = document.getElementById('frame-host');
          const shadowFrame = host?.shadowRoot?.querySelector(
            'iframe#shadow-frame',
          ) as HTMLIFrameElement | null;
          return {
            queryLight: document.querySelector('#shadow-frame'),
            shadowFrameExists: !!shadowFrame,
            shadowFrameSrc: shadowFrame?.getAttribute('src') ?? null,
            lightIframeIds: [...document.querySelectorAll('iframe')].map((el) => el.id),
          };
        });

        // expect: document.querySelector('#shadow-frame') returns null.
        expect(domInfo.queryLight).toBeNull();

        // expect: document.getElementById('frame-host').shadowRoot.querySelector('iframe#shadow-frame') returns the iframe.
        expect(domInfo.shadowFrameExists).toBe(true);

        // expect: The iframe src is '/iframes_advanced/frame?name=shadow'.
        expect(domInfo.shadowFrameSrc).toBe('/iframes_advanced/frame?name=shadow');
      });

      await test.step('Open the shadow iframe with a Playwright frame locator (the selector engine pierces the open shadow root).', async () => {
        const frame = page.locator('#frame-host').locator('#shadow-frame').contentFrame();

        // expect: The frame shows heading level 4 'Frame: shadow'.
        await expect(frame.getByRole('heading', { level: 4, name: 'Frame: shadow' })).toBeVisible();

        // expect: The frame shows a button 'Send a message to the page'.
        await expect(
          frame.getByRole('button', { name: 'Send a message to the page' }),
        ).toBeVisible();

        // expect: The frame is not one of the two iframe elements counted by document.querySelectorAll('iframe').
        expect(domInfo.lightIframeIds).toEqual(['sandboxed-frame', 'srcdoc-frame']);
        expect(domInfo.lightIframeIds).not.toContain('shadow-frame');
      });
    });
  });
});

// From shadow-message.spec.ts
test.describe('shadow-message', () => {
  test.describe('postMessage communication', () => {
    test('@regression Shadow DOM frame sends a message to the page', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced and click the button inside the shadow DOM iframe.', async () => {
        await page.goto('/iframes_advanced');
        const shadowFrame = page.locator('#frame-host').locator('#shadow-frame').contentFrame();
        await shadowFrame.getByRole('button', { name: 'Send a message to the page' }).click();

        // expect: #message-log text becomes 'Message from the shadow frame: hello'.
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the shadow frame: hello',
        );

        // expect: The button inside #shadow-frame changes to 'Message sent'.
        await expect(shadowFrame.getByRole('button', { name: 'Message sent' })).toBeVisible();
      });

      await test.step('Click the sandboxed frame button afterwards.', async () => {
        const sandboxFrame = page.frameLocator('#sandboxed-frame');
        await sandboxFrame.getByRole('button', { name: 'Send a message to the page' }).click();

        // expect: #message-log is replaced by 'Message from the sandboxed frame: hello' (the log shows only the last message).
        await expect(page.locator('#message-log')).toHaveText(
          'Message from the sandboxed frame: hello',
        );

        // expect: No duplicate log entries are created.
        const logState = await page.locator('#message-log').evaluate((el) => ({
          childNodes: el.childNodes.length,
          text: el.textContent,
          innerHTML: el.innerHTML,
        }));
        expect(logState.childNodes).toBe(1);
        expect(logState.text).toBe('Message from the sandboxed frame: hello');
        expect(logState.innerHTML).toBe('Message from the sandboxed frame: hello');
      });
    });
  });
});

// From srcdoc-frame.spec.ts
test.describe('srcdoc-frame', () => {
  test.describe('Page and frame structure', () => {
    test('@regression srcdoc iframe renders inline HTML and accepts input', async ({ page }) => {
      await test.step('Navigate to /iframes_advanced and inspect the srcdoc frame document.', async () => {
        await page.goto('/iframes_advanced');
        const srcdocInfo = await page.evaluate(() => {
          const frame = document.querySelector('#srcdoc-frame') as HTMLIFrameElement;
          const doc = frame.contentDocument;
          return {
            src: frame.getAttribute('src'),
            srcdoc: frame.getAttribute('srcdoc') ?? '',
            readable: !!doc,
            docHref: doc?.location.href ?? null,
            text: doc?.querySelector('#srcdoc-text')?.textContent ?? null,
            placeholder: doc?.querySelector('#srcdoc-input')?.getAttribute('placeholder') ?? null,
          };
        });

        // expect: #srcdoc-frame has no src attribute and a non-empty srcdoc attribute.
        expect(srcdocInfo.src).toBeNull();
        expect(srcdocInfo.srcdoc.length).toBeGreaterThan(0);

        // expect: Its contentDocument is readable and contentDocument.location.href is 'about:srcdoc'.
        expect(srcdocInfo.readable).toBe(true);
        expect(srcdocInfo.docHref).toBe('about:srcdoc');

        // expect: The frame contains p#srcdoc-text with text 'Hello from srcdoc' and input#srcdoc-input with placeholder 'Type here'.
        expect(srcdocInfo.text).toBe('Hello from srcdoc');
        expect(srcdocInfo.placeholder).toBe('Type here');
      });

      await test.step("Type 'hello srcdoc' into the srcdoc input.", async () => {
        const frame = page.frameLocator('#srcdoc-frame');
        const input = frame.locator('#srcdoc-input');
        await input.fill('hello srcdoc');

        // expect: The input value inside the frame is 'hello srcdoc'.
        await expect(input).toHaveValue('hello srcdoc');

        // expect: The parent page's #content text does not include 'hello srcdoc', confirming the value lives in the frame.
        await expect(page.locator('#content')).not.toContainText('hello srcdoc');

        // expect: No navigation occurs.
        await expect(page).toHaveURL('/iframes_advanced');
      });
    });
  });
});

// From trailing-slash-404.spec.ts
test.describe('trailing-slash-404', () => {
  test.describe('Frame endpoint and edge cases', () => {
    test('@regression Trailing slash returns 404', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/iframes_advanced/ and capture the response.
      const response = await page.goto('/iframes_advanced/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: The body contains 'Not Found'.
      await expect(page.locator('body')).toContainText('Not Found');

      // expect: No 'Advanced Iframes' heading or iframe elements are rendered.
      await expect(page.getByRole('heading', { name: 'Advanced Iframes' })).toHaveCount(0);
      await expect(page.locator('iframe')).toHaveCount(0);
    });
  });
});
