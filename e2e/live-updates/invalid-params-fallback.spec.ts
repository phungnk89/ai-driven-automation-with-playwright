// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Query edge cases and error handling', () => {
  test('Non-numeric count and interval fall back to server defaults', async ({ page }) => {
    const start = page.locator('#start');
    const connection = page.locator('#connection');
    const updates = page.locator('#updates li.update');

    let sseRequestPromise: Promise<import('@playwright/test').Request>;

    await test.step('Navigate to https://the-internet.herokuapp.com/live_updates?count=abc&interval=abc and set up a request listener for...', async () => {
      await page.goto('/live_updates?count=abc&interval=abc');
      sseRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );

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

    await test.step("Click 'Start updates' and wait for the request.", async () => {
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
      const firstRequest = await sseRequestPromise;

      // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?` with no `count` or `interval` parameters (invalid values are omitted).
      expect(firstRequest.url()).toBe(fullUrl('/live_updates/events?'));
      const parsedFirstUrl = new URL(firstRequest.url());
      expect(parsedFirstUrl.searchParams.has('count')).toBe(false);
      expect(parsedFirstUrl.searchParams.has('interval')).toBe(false);

      // expect: `#start` is disabled and `#connection` shows 'Connecting...'.
      expect(immediateState?.disabled).toBe(true);
      expect(immediateState?.connection).toBe('Connecting...');
    });

    await test.step("Wait for 'Done: the server sent all updates' (timeout at least 20 seconds).", async () => {
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 25000 });

      // expect: List has 5 items 'Update 1 of 5'..'Update 5 of 5' with `data-id` '1'..'5'.
      await expect(updates).toHaveCount(5);
      await expect(updates).toHaveText(
        Array.from({ length: 5 }, (_, index) => `Update ${index + 1} of 5`),
      );
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(['1', '2', '3', '4', '5']);
    });

    await test.step("Navigate to `/live_updates?count=-1&interval=-5` and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=-1&interval=-5');
      const secondRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );
      await start.click();
      const secondRequest = await secondRequestPromise;

      // expect: SSE request URL has no query parameters (negative values fail the digits-only check).
      expect(secondRequest.url()).toBe(fullUrl('/live_updates/events?'));
      expect(new URL(secondRequest.url()).searchParams.toString()).toBe('');

      // expect: Wait for completion: list has 5 items 'Update 1 of 5'..'Update 5 of 5' within 20 seconds.
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });
      await expect(updates).toHaveCount(5);
      await expect(updates).toHaveText(
        Array.from({ length: 5 }, (_, index) => `Update ${index + 1} of 5`),
      );
    });
  });
});
