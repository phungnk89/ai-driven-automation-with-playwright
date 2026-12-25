// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Network events and event log', () => {
  test('Failing request (HTTP 500) is logged without a page error', async ({ page }) => {
    let pageErrors: Error[];
    let consoleMessages: { type: string; text: string }[];

    await test.step("Navigate to /network_console and start collecting `page.on('pageerror')` events and console messages.", async () => {
      pageErrors = [];
      consoleMessages = [];
      page.on('pageerror', (error) => pageErrors.push(error));
      page.on('console', (message) =>
        consoleMessages.push({ type: message.type(), text: message.text() }),
      );
      await page.goto('/network_console');

      // expect: `#event-log` is empty.
      await expect(page.locator('#event-log li')).toHaveCount(0);
    });

    await test.step('Register a response listener for `/status_codes/500`, then click `#fetch-error` ("Request that fails (500)").', async () => {
      const requestPromise = page.waitForRequest((request) =>
        request.url().includes('/status_codes/500'),
      );
      const responsePromise = page.waitForResponse((response) =>
        response.url().includes('/status_codes/500'),
      );
      await page.locator('#fetch-error').click();
      const request = await requestPromise;
      const response = await responsePromise;

      // expect: A `GET` request is made to `https://the-internet.herokuapp.com/status_codes/500`.
      expect(request.method()).toBe('GET');
      expect(request.url()).toBe(fullUrl('/status_codes/500'));

      // expect: The response status is 500.
      expect(response.status()).toBe(500);
    });

    await test.step('Wait for the event log to update.', async () => {
      const items = page.locator('#event-log li');
      await expect(items).toHaveCount(1);

      // expect: `#event-log` has exactly one item with class `fetch-error` and exact text `Request failed with status 500`.
      await expect(items.first()).toHaveClass('fetch-error');
      await expect(items.first()).toHaveText('Request failed with status 500');

      // expect: The captured console includes an error containing `500` (e.g. `Failed to load resource: the server responded with a status of 500 ()`).
      await expect
        .poll(() => consoleMessages.some((msg) => msg.type === 'error' && msg.text.includes('500')))
        .toBe(true);

      // expect: No `pageerror` event was emitted for this action.
      expect(pageErrors).toHaveLength(0);

      // expect: The page remains interactive and responsive to further actions.
      await page.locator('#log-console').click();
      await expect(page.locator('#event-log li.log-console')).toHaveCount(1);
      await expect(page.locator('#event-log li.log-console')).toHaveText(
        'Logged a message, a warning and an error',
      );
    });
  });
});
