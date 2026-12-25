// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Default and valid-parameter runs', () => {
  test('Valid count and interval query parameters are forwarded and respected', async ({
    page,
  }) => {
    let sseRequestPromise: Promise<import('@playwright/test').Request>;
    let start: import('@playwright/test').Locator;
    let connection: import('@playwright/test').Locator;
    let updates: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/live_updates?count=3&interval=200 and set up a request listener for `/...', async () => {
      await page.goto('/live_updates?count=3&interval=200');
      sseRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );

      start = page.locator('#start');
      connection = page.locator('#connection');
      updates = page.locator('#updates li.update');

      await page.evaluate(() => {
        const store = window as unknown as {
          __startSnapshot: {
            disabled: boolean;
            connection: string | null;
            updateCount: number;
          } | null;
        };
        store.__startSnapshot = null;
        document.addEventListener(
          'click',
          (event) => {
            const target = event.target as HTMLElement | null;
            if (!target?.closest('#start')) {
              return;
            }
            const button = document.getElementById('start') as HTMLButtonElement;
            store.__startSnapshot = {
              disabled: button.disabled,
              connection: document.getElementById('connection')?.textContent ?? null,
              updateCount: document.querySelectorAll('#updates li').length,
            };
          },
          { once: true },
        );
      });
    });

    await test.step("Click 'Start updates'.", async () => {
      await start.click();
      const immediateState = await page.evaluate(
        () =>
          (
            window as unknown as {
              __startSnapshot: {
                disabled: boolean;
                connection: string | null;
                updateCount: number;
              } | null;
            }
          ).__startSnapshot,
      );

      // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=3&interval=200`.
      const sseRequest = await sseRequestPromise;
      expect(sseRequest.url()).toBe(fullUrl('/live_updates/events?count=3&interval=200'));

      // expect: `#start` is disabled and `#connection` shows 'Connecting...'.
      expect(immediateState?.disabled).toBe(true);
      expect(immediateState?.connection).toBe('Connecting...');
    });

    await test.step("Wait with a timeout of at least 15 seconds for 'Done: the server sent all updates'.", async () => {
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });

      // expect: `#updates li.update` has count 3.
      await expect(updates).toHaveCount(3);

      // expect: Texts are 'Update 1 of 3', 'Update 2 of 3', 'Update 3 of 3' in order.
      await expect(updates).toHaveText(['Update 1 of 3', 'Update 2 of 3', 'Update 3 of 3']);

      // expect: `data-id` values are '1', '2', '3' in order.
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(['1', '2', '3']);

      // expect: Every `li` has class 'update', and `#start` is re-enabled.
      await expect(page.locator('#updates li')).toHaveCount(3);
      expect(
        await page
          .locator('#updates li')
          .evaluateAll((items) => items.every((item) => item.classList.contains('update'))),
      ).toBe(true);
      await expect(start).toBeEnabled();
    });
  });
});
