// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('JavaScript error page behavior', () => {
  test('HTTP response and minimal document structure', async ({ page }) => {
    let body: string;

    await test.step('Navigate to /javascript_error, capturing the main response and network responses/requests.', async () => {
      const responseInfo: { url: string; status: number }[] = [];
      page.on('response', (response) => {
        responseInfo.push({ url: response.url(), status: response.status() });
      });
      const response = await page.goto('/javascript_error');
      expect(response).not.toBeNull();

      // expect: Main response status is 200 and content-type header is 'text/html;charset=utf-8'.
      expect(response!.status()).toBe(200);
      expect(response!.headers()['content-type']).toContain('text/html;charset=utf-8');

      // expect: Response body length is about 476 characters and contains 'This page has a JavaScript error in the onload event.' and '<title>Page with JavaScript errors on load</title>'.
      body = await response!.text();
      expect(body.length).toBeGreaterThanOrEqual(450);
      expect(body.length).toBeLessThanOrEqual(520);
      expect(body).toContain('This page has a JavaScript error in the onload event.');
      expect(body).toContain('<title>Page with JavaScript errors on load</title>');

      // expect: The stylesheet '/css/sauce.css' is loaded with status 200 and a font resource under '/fonts/' also returns 200.
      await expect
        .poll(() => responseInfo.some((r) => r.url.includes('/css/sauce.css')))
        .toBe(true);
      await expect.poll(() => responseInfo.some((r) => r.url.includes('/fonts/'))).toBe(true);
      const cssResponse = responseInfo.find((r) => r.url.includes('/css/sauce.css'));
      const fontResponse = responseInfo.find((r) => r.url.includes('/fonts/'));
      expect(cssResponse).toBeDefined();
      expect(cssResponse!.status).toBe(200);
      expect(fontResponse).toBeDefined();
      expect(fontResponse!.status).toBe(200);
    });

    await test.step('Inspect the DOM structure of the loaded document.', async () => {
      // expect: `#content`, `#flash-messages`, `.example`, `#page-footer` and `.skip-link` do not exist (count 0).
      for (const selector of [
        '#content',
        '#flash-messages',
        '.example',
        '#page-footer',
        '.skip-link',
      ]) {
        await expect(page.locator(selector)).toHaveCount(0);
      }

      // expect: There are 0 links (`a`), 0 headings (`h1, h2, h3, h4`) and 1 paragraph.
      await expect(page.locator('a')).toHaveCount(0);
      await expect(page.locator('h1, h2, h3, h4')).toHaveCount(0);
      await expect(page.locator('p')).toHaveCount(1);

      // expect: `page.title()` is not 'The Internet' and is not empty.
      const title = await page.title();
      expect(title).not.toBe('The Internet');
      expect(title).not.toBe('');
      expect(title).toBe('Page with JavaScript errors on load');

      // expect: The document contains exactly one `<head>` and one `<body>` after browser normalization, and the body has only the single paragraph as element content.
      const structure = await page.evaluate(() => ({
        heads: document.querySelectorAll('head').length,
        bodies: document.querySelectorAll('body').length,
        bodyChildren: Array.from(document.body.children).map((el) => el.tagName),
      }));
      expect(structure.heads).toBe(1);
      expect(structure.bodies).toBe(1);
      expect(structure.bodyChildren).toEqual(['P']);
    });
  });
});
