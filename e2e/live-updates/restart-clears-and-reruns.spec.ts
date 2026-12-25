// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Restart behavior', () => {
  test('Starting again after completion clears the list and reruns the stream', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=200 and set up a request listener for `/live_updates/events`.
    await page.goto('/live_updates?count=2&interval=200');
    const sseRequestUrls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/live_updates/events')) {
        sseRequestUrls.push(request.url());
      }
    });

    const start = page.locator('#start');
    const connection = page.locator('#connection');
    const updates = page.locator('#updates li.update');

    // 2. Click 'Start updates' and wait for 'Done: the server sent all updates' (timeout at least 15 seconds).
    const firstRequestPromise = page.waitForRequest(
      (request) => request.url().includes('/live_updates/events'),
      { timeout: 10000 },
    );
    await start.click();
    const firstRequest = await firstRequestPromise;
    await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });

    // expect: List has 2 items 'Update 1 of 2', 'Update 2 of 2' and `#start` is enabled.
    await expect(updates).toHaveCount(2);
    await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
    await expect(start).toBeEnabled();

    // expect: One SSE request has been recorded.
    expect(firstRequest.url()).toBe(fullUrl('/live_updates/events?count=2&interval=200'));
    expect(sseRequestUrls).toHaveLength(1);

    // 3. Click 'Start updates' a second time.
    const secondRequestPromise = page.waitForRequest(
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

    // expect: Immediately the previous items are cleared (`#updates li.update` count is 0).
    expect(immediateState?.updateCount).toBe(0);

    // expect: `#start` is disabled and `#connection` shows 'Connecting...'.
    expect(immediateState?.disabled).toBe(true);
    expect(immediateState?.connection).toBe('Connecting...');

    // 4. Wait for 'Done: the server sent all updates' again (timeout at least 15 seconds).
    const secondRequest = await secondRequestPromise;
    await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });

    // expect: A second SSE request to `/live_updates/events?count=2&interval=200` was issued.
    expect(secondRequest.url()).toBe(fullUrl('/live_updates/events?count=2&interval=200'));
    expect(sseRequestUrls).toHaveLength(2);
    expect(sseRequestUrls[1]).toBe(fullUrl('/live_updates/events?count=2&interval=200'));

    // expect: List again has exactly 2 items 'Update 1 of 2', 'Update 2 of 2' with `data-id` '1', '2' (ids restart, no duplicates from the first run).
    await expect(updates).toHaveCount(2);
    await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
    expect(
      await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
    ).toEqual(['1', '2']);

    // expect: `#start` is enabled again.
    await expect(start).toBeEnabled();
  });
});
