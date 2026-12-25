// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Default and valid-parameter runs', () => {
  test('Default run streams five updates and finishes', async ({ page }) => {
    let sseRequestUrls: string[];
    let sseRequestPromise: Promise<import('@playwright/test').Request>;
    let start: import('@playwright/test').Locator;
    let connection: import('@playwright/test').Locator;
    let updates: import('@playwright/test').Locator;

    await test.step('Navigate to /live_updates and set up a request listener for URLs containing `/live_updates/events`.', async () => {
      await page.goto('/live_updates');
      sseRequestUrls = [];
      page.on('request', (request) => {
        if (request.url().includes('/live_updates/events')) {
          sseRequestUrls.push(request.url());
        }
      });
      sseRequestPromise = page.waitForRequest(
        (request) => request.url().includes('/live_updates/events'),
        { timeout: 10000 },
      );

      start = page.locator('#start');
      connection = page.locator('#connection');
      updates = page.locator('#updates li.update');

      // Install a synchronous click observer to capture the state immediately after the page's own click handler runs.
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

      // expect: Immediately `#start` is disabled.
      expect(immediateState?.disabled).toBe(true);

      // expect: `#connection` shows 'Connecting...'.
      expect(immediateState?.connection).toBe('Connecting...');

      // expect: `#updates` has 0 items (list was cleared).
      expect(immediateState?.updateCount).toBe(0);
    });

    await test.step('Wait for the SSE request to be issued.', async () => {
      const sseRequest = await sseRequestPromise;

      // expect: The request URL is `https://the-internet.herokuapp.com/live_updates/events?` (no query parameters).
      expect(sseRequest.url()).toBe(fullUrl('/live_updates/events?'));
      expect(sseRequestUrls).toEqual([fullUrl('/live_updates/events?')]);
    });

    await test.step("Wait with a timeout of at least 15 seconds for `#connection` to show 'Done: the server sent all updates'.", async () => {
      await expect(connection).toHaveText('Done: the server sent all updates', { timeout: 20000 });

      // expect: `#updates li.update` has count 5.
      await expect(updates).toHaveCount(5);

      // expect: Items have texts 'Update 1 of 5', 'Update 2 of 5', 'Update 3 of 5', 'Update 4 of 5', 'Update 5 of 5' in DOM order.
      await expect(updates).toHaveText([
        'Update 1 of 5',
        'Update 2 of 5',
        'Update 3 of 5',
        'Update 4 of 5',
        'Update 5 of 5',
      ]);

      // expect: Each item's `data-id` is '1', '2', '3', '4', '5' respectively.
      expect(
        await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
      ).toEqual(['1', '2', '3', '4', '5']);

      // expect: `#start` is enabled again.
      await expect(start).toBeEnabled();
    });
  });
});
