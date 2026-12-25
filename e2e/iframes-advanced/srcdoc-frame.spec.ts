// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page and frame structure', () => {
  test('srcdoc iframe renders inline HTML and accepts input', async ({ page }) => {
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
