// spec: specs/status-codes.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Index page', () => {
  test('Initial page state and status code links', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/status_codes (baseURL + /status_codes) and keep the main response.', async () => {
      const response = await page.goto('/status_codes');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Status Codes" is visible and is the only h3 on the page.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
      await expect(page.locator('h3')).toHaveCount(1);

      // expect: The page has no h4 headings.
      await expect(page.locator('h4')).toHaveCount(0);
    });

    await test.step('Inspect the explanatory paragraphs and external link.', async () => {
      const paragraphs = page.locator('#content p');

      // expect: The paragraph mentioning "HTTP status codes are a standard set of numbers used to communicate from a web server to your browser" is visible.
      const introParagraph = paragraphs.first();
      await expect(introParagraph).toBeVisible();
      await expect(introParagraph).toContainText(
        'HTTP status codes are a standard set of numbers used to communicate from a web server to your browser',
      );

      // expect: The paragraph "Some standard status codes you will run into include but are not limited to:" is visible.
      await expect(
        page.getByText(
          'Some standard status codes you will run into include but are not limited to:',
        ),
      ).toBeVisible();

      // expect: The "here" link in the first paragraph has text "here" and href="http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml".
      const hereLink = introParagraph.getByRole('link');
      await expect(hereLink).toHaveText('here');
      await expect(hereLink).toHaveAttribute(
        'href',
        'http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml',
      );

      // expect: The external "here" link has no target attribute.
      expect(await hereLink.getAttribute('target')).toBeNull();
    });

    await test.step('Inspect the status code list.', async () => {
      const listItems = page.locator('#content ul li');

      // expect: #content ul li count is 4.
      await expect(listItems).toHaveCount(4);

      // expect: List item texts are exactly ["200", "301", "404", "500"] in order.
      await expect(listItems).toHaveText(['200', '301', '404', '500']);

      // expect: Link href attributes are exactly ["status_codes/200", "status_codes/301", "status_codes/404", "status_codes/500"].
      const links = page.locator('#content ul li a');
      expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
        'status_codes/200',
        'status_codes/301',
        'status_codes/404',
        'status_codes/500',
      ]);

      // expect: Resolved link URLs are https://the-internet.herokuapp.com/status_codes/200, .../301, .../404 and .../500.
      expect(
        await links.evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).href)),
      ).toEqual([
        fullUrl('/status_codes/200'),
        fullUrl('/status_codes/301'),
        fullUrl('/status_codes/404'),
        fullUrl('/status_codes/500'),
      ]);
    });

    await test.step('Check the footer.', async () => {
      // expect: Links "Elemental Selenium" and "Sauce Labs" are visible.
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
