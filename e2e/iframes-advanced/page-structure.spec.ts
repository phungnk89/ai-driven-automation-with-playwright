// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page and frame structure', () => {
  test('Initial page structure and iframe inventory', async ({ page }) => {
    await test.step('Navigate to /iframes_advanced.', async () => {
      await page.goto('/iframes_advanced');

      // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/iframes_advanced.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/iframes_advanced');

      // expect: The content has an H3 'Advanced Iframes' and exactly three H4 headings: 'Sandboxed iframe (acts like cross-origin)', 'srcdoc iframe' and 'Iframe inside shadow DOM'.
      await expect(page.getByRole('heading', { level: 3, name: 'Advanced Iframes' })).toBeVisible();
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
