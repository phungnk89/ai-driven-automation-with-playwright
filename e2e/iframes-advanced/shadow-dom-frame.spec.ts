// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page and frame structure', () => {
  test('Iframe inside shadow DOM is reachable only through the host', async ({ page }) => {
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
      await expect(frame.getByRole('button', { name: 'Send a message to the page' })).toBeVisible();

      // expect: The frame is not one of the two iframe elements counted by document.querySelectorAll('iframe').
      expect(domInfo.lightIframeIds).toEqual(['sandboxed-frame', 'srcdoc-frame']);
      expect(domInfo.lightIframeIds).not.toContain('shadow-frame');
    });
  });
});
