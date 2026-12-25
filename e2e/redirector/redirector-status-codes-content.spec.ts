// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Redirect Link', () => {
  test('Destination Status Codes page content and links', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/status_codes (fresh load).', async () => {
      const response = await page.goto('/status_codes');

      // expect: Navigation response status is 200.
      expect(response?.status()).toBe(200);

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Status Codes' is visible.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

      // expect: Paragraph text explains HTTP status codes and includes the standard codes 200, 301, 404, and 500.
      const paragraph = page.locator('#content p').first();
      const content = page.locator('#content');
      await expect(paragraph).toContainText('HTTP status codes are a standard set of numbers');
      await expect(content).toContainText('Some standard status codes you will run into include');
      for (const code of ['200', '301', '404', '500']) {
        await expect(content).toContainText(code);
      }
    });

    await test.step('Inspect the links inside #content.', async () => {
      const links = page.locator('#content a');

      // expect: Exactly five links are present inside #content.
      await expect(links).toHaveCount(5);

      // expect: The link 'here' has href http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml.
      const here = links.filter({ hasText: /^here$/ });
      await expect(here).toHaveCount(1);
      await expect(here).toHaveAttribute(
        'href',
        'http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml',
      );

      // expect: Links '200', '301', '404', and '500' have hrefs 'status_codes/200', 'status_codes/301', 'status_codes/404', and 'status_codes/500' respectively.
      for (const code of ['200', '301', '404', '500']) {
        const link = links.filter({ hasText: new RegExp(`^${code}$`) });
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', `status_codes/${code}`);
      }
    });
  });
});
