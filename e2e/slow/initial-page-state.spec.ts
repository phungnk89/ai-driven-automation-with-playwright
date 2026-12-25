// spec: specs/slow.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const EXPECTED_PARAGRAPH =
  'At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete.';

test.describe('Page rendering and navigation', () => {
  test('Initial page state and content while the slow request is in flight', async ({ page }) => {
    let requests: Array<{ url: string; method: string; resourceType: string }>;
    let responses: string[];

    await test.step('Before navigating, register listeners for request/response events on URLs containing /slow_external; then navigate to...', async () => {
      requests = [];
      responses = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_external')) {
          requests.push({
            url: request.url(),
            method: request.method(),
            resourceType: request.resourceType(),
          });
        }
      });
      page.on('response', (response) => {
        if (response.url().includes('/slow_external')) {
          responses.push(response.url());
        }
      });

      const response = await page.goto('/slow', { waitUntil: 'domcontentloaded' });

      // expect: The main response status is 200.
      expect(response?.status()).toBe(200);

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Slow Resources" is visible.
      await expect(page.getByRole('heading', { name: 'Slow Resources', level: 3 })).toBeVisible();

      // expect: The paragraph containing the rogue GET request text is visible and reads exactly the expected text.
      const paragraph = page.locator('#content .example p');
      await expect(paragraph).toHaveCount(1);
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toHaveText(EXPECTED_PARAGRAPH);

      // expect: #content contains no links (#content a count is 0) and page has no h4 headings.
      await expect(page.locator('#content a')).toHaveCount(0);
      await expect(page.locator('h4')).toHaveCount(0);
    });

    await test.step('Inspect the captured network activity immediately after the page has loaded.', async () => {
      // expect: Exactly one GET request to https://the-internet.herokuapp.com/slow_external has been issued with resource type xhr.
      await expect.poll(() => requests.length, { timeout: 2000 }).toBe(1);
      expect(requests).toEqual([
        { url: fullUrl('/slow_external'), method: 'GET', resourceType: 'xhr' },
      ]);

      // expect: No response for /slow_external has been received yet (the request is still pending).
      expect(responses).toHaveLength(0);
    });

    await test.step('Inspect footer and header links.', async () => {
      // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have target="_blank".
      const selenium = page.getByRole('link', { name: 'Elemental Selenium' });
      const sauceLabs = page.getByRole('link', { name: 'Sauce Labs' });
      await expect(selenium).toBeVisible();
      await expect(selenium).toHaveAttribute('target', '_blank');
      await expect(sauceLabs).toBeVisible();
      await expect(sauceLabs).toHaveAttribute('target', '_blank');

      // expect: Header home link a.home-link exists with href="/" and accessible name "The Internet: home".
      const home = page.locator('a.home-link');
      await expect(home).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
    });
  });
});
