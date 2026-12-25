// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Root subdirectory page', () => {
  test('Root page links to both child directories with exact labels', async ({ page }) => {
    await test.step('Navigate to /subdirectories.', async () => {
      await page.goto('/subdirectories');

      // expect: Heading level 1 "Subdirectories" is visible.
      await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
    });

    await test.step('Inspect the ordered list links.', async () => {
      const links = page.locator('#content ol li a');

      // expect: #content ol li a count is 2.
      await expect(links).toHaveCount(2);

      // expect: Link texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"] in that order.
      expect(await links.evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual([
        '/subdirectories/one',
        '/subdirectories/two',
      ]);

      // expect: href attributes are ["/subdirectories/one", "/subdirectories/two"].
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        '/subdirectories/one',
        '/subdirectories/two',
      ]);

      // expect: Resolved URLs are https://the-internet.herokuapp.com/subdirectories/one and .../two.
      expect(
        await links.evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).href)),
      ).toEqual([fullUrl('/subdirectories/one'), fullUrl('/subdirectories/two')]);

      // expect: Each link contains a <pre> element with matching text ("/subdirectories/one" and "/subdirectories/two").
      const linkPres = page.locator('#content ol li a pre');
      await expect(linkPres).toHaveCount(2);
      await expect(linkPres.nth(0)).toHaveText('/subdirectories/one');
      await expect(linkPres.nth(1)).toHaveText('/subdirectories/two');
    });

    await test.step('Confirm no self link and no extra links are inside the content area.', async () => {
      // expect: #content ol li texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"].
      expect(
        await page
          .locator('#content ol li')
          .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
      ).toEqual(['/subdirectories/one', '/subdirectories/two']);

      // expect: #content a count is 2 (no link to "/subdirectories" and no other links in #content).
      await expect(page.locator('#content a')).toHaveCount(2);
      await expect(page.locator('#content a[href="/subdirectories"]')).toHaveCount(0);
    });
  });
});
