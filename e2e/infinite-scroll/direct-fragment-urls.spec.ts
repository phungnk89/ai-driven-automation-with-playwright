// spec: specs/infinite-scroll.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Hidden link and direct fragment URLs', () => {
  test('Direct fragment URLs render bare next-page fragments', async ({ page }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/1.', async () => {
      const response1 = await page.goto('/infinite_scroll/1');
      expect(response1).not.toBeNull();

      // expect: Response status is 200 with content-type 'text/html;charset=utf-8'.
      expect(response1!.status()).toBe(200);
      expect(response1!.headers()['content-type']).toContain('text/html;charset=utf-8');

      // expect: Page URL is https://the-internet.herokuapp.com/infinite_scroll/1 and document title is empty (not 'The Internet').
      expect(page.url()).toBe(fullUrl('/infinite_scroll/1'));
      await expect(page).toHaveTitle('');

      // expect: No heading (h3), no `.scroll` container and no `.jscroll-inner` exists.
      await expect(page.locator('h3')).toHaveCount(0);
      await expect(page.locator('.scroll')).toHaveCount(0);
      await expect(page.locator('.jscroll-inner')).toHaveCount(0);

      // expect: The body contains a `<br>` followed by lorem text (body text longer than 1000 characters) and exactly one link, 'next page', with href '/infinite_scroll/2'.
      const fragment1 = await page.evaluate(() => ({
        startsWithBr: document.body.innerHTML.trimStart().startsWith('<br>'),
        bodyTextLength: (document.body.textContent ?? '').trim().length,
        links: Array.from(document.querySelectorAll('a')).map((a) => ({
          text: (a.textContent ?? '').trim(),
          href: a.getAttribute('href'),
        })),
      }));
      expect(fragment1.startsWithBr).toBe(true);
      expect(fragment1.bodyTextLength).toBeGreaterThan(1000);
      expect(fragment1.links).toEqual([{ text: 'next page', href: '/infinite_scroll/2' }]);
    });

    await test.step('Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/2.', async () => {
      const response2 = await page.goto('/infinite_scroll/2');
      expect(response2).not.toBeNull();

      // expect: Response status is 200, document title is empty, and no `.scroll` container exists.
      expect(response2!.status()).toBe(200);
      await expect(page).toHaveTitle('');
      await expect(page.locator('.scroll')).toHaveCount(0);

      // expect: The single link 'next page' has href '/infinite_scroll/3'.
      const links2 = await page
        .locator('a')
        .evaluateAll((els) =>
          els.map((a) => ({ text: (a.textContent ?? '').trim(), href: a.getAttribute('href') })),
        );
      expect(links2).toEqual([{ text: 'next page', href: '/infinite_scroll/3' }]);
    });

    await test.step('Request https://the-internet.herokuapp.com/infinite_scroll/15 via the browser context request API.', async () => {
      const response15 = await page.context().request.get('/infinite_scroll/15');

      // expect: Status is 200 and the returned HTML still ends with a link to '/infinite_scroll/16' (fragments keep incrementing; no terminal page is reached in normal use).
      expect(response15.status()).toBe(200);
      const html15 = await response15.text();
      expect(html15).toMatch(/<a href=['"]\/infinite_scroll\/16['"]>next page<\/a>\s*$/);
    });
  });
});
