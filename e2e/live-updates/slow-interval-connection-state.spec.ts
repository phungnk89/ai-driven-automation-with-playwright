// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Default and valid-parameter runs', () => {
  test('Slow interval exposes the intermediate connected state', async ({ page }) => {
    let sseRequestPromise: Promise<import('@playwright/test').Request>;
    let start: import('@playwright/test').Locator;
    let connection: import('@playwright/test').Locator;
    let updates: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=2000 and click 'Start updates'.", async () => {
      await page.goto('/live_updates?count=2&interval=2000');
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

      // expect: `#connection` shows 'Connecting...' and `#start` is disabled.
      expect(immediateState?.connection).toBe('Connecting...');
      expect(immediateState?.disabled).toBe(true);
    });

    await test.step("Wait for `#connection` to show 'Connected, waiting for updates' (timeout at least 10 seconds).", async () => {
      await expect(connection).toHaveText('Connected, waiting for updates', { timeout: 10000 });

      // expect: `#start` is still disabled while updates are in progress.
      await expect(start).toBeDisabled();

      // expect: The SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=2&interval=2000`.
      const sseRequest = await sseRequestPromise;
      expect(sseRequest.url()).toBe(fullUrl('/live_updates/events?count=2&interval=2000'));

      // expect: The first item 'Update 1 of 2' with `data-id` '1' appears (list count is 1 or 2 at this stage, never more than 2).
      await expect(updates.first()).toHaveText('Update 1 of 2', { timeout: 10000 });
      await expect(updates.first()).toHaveAttribute('data-id', '1');
      const countAtFirstUpdate = await updates.count();
      expect(countAtFirstUpdate).toBeGreaterThanOrEqual(1);
      expect(countAtFirstUpdate).toBeLessThanOrEqual(2);
    });

    await test.step("Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 15 seconds).", async () => {
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });

      // expect: `#updates li.update` has count 2 with texts 'Update 1 of 2', 'Update 2 of 2' and `data-id` '1', '2'.
      await expect(updates).toHaveCount(2);
      await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(['1', '2']);

      // expect: `#start` is enabled again.
      await expect(start).toBeEnabled();
    });
  });
});
