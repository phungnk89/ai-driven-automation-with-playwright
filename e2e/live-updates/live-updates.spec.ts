// spec: specs/live-updates.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From count-maximum.spec.ts
test.describe('count-maximum', () => {
  test.describe('Default and valid-parameter runs', () => {
    test('@regression Maximum count boundary streams ten updates in order', async ({ page }) => {
      let sseRequestPromise: Promise<import('@playwright/test').Request>;
      let start: import('@playwright/test').Locator;
      let connection: import('@playwright/test').Locator;
      let updates: import('@playwright/test').Locator;

      await test.step("Navigate to /live_updates?count=10&interval=200 and click 'Start updates'.", async () => {
        await page.goto('/live_updates?count=10&interval=200');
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
            __firstUpdate: { disabled: boolean; text: string | null; dataId: string | null } | null;
          };
          store.__startSnapshot = null;
          store.__firstUpdate = null;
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
          const list = document.getElementById('updates')!;
          new MutationObserver(() => {
            const first = list.querySelector('li.update');
            if (first && store.__firstUpdate === null) {
              store.__firstUpdate = {
                disabled: (document.getElementById('start') as HTMLButtonElement).disabled,
                text: first.textContent,
                dataId: first.getAttribute('data-id'),
              };
            }
          }).observe(list, { childList: true });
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

        // expect: `#start` is disabled and `#connection` shows 'Connecting...'.
        expect(immediateState?.disabled).toBe(true);
        expect(immediateState?.connection).toBe('Connecting...');
      });

      await test.step('Wait for the first update to appear.', async () => {
        await expect(updates.first()).toHaveText('Update 1 of 10', { timeout: 15000 });

        // expect: `#updates li.update` has count at least 1.
        const countAtFirstUpdate = await updates.count();
        expect(countAtFirstUpdate).toBeGreaterThanOrEqual(1);
        expect(countAtFirstUpdate).toBeLessThanOrEqual(10);

        // expect: The first item has text 'Update 1 of 10' and `data-id` '1'.
        await expect(updates.first()).toHaveText('Update 1 of 10');
        await expect(updates.first()).toHaveAttribute('data-id', '1');

        // expect: `#start` is still disabled until all updates finish.
        const firstUpdateState = await page.evaluate(
          () =>
            (
              window as unknown as {
                __firstUpdate: {
                  disabled: boolean;
                  text: string | null;
                  dataId: string | null;
                } | null;
              }
            ).__firstUpdate,
        );
        expect(firstUpdateState).toEqual({
          disabled: true,
          text: 'Update 1 of 10',
          dataId: '1',
        });
      });

      await test.step("Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 20 seconds).", async () => {
        const sseRequest = await sseRequestPromise;
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 25000,
        });

        // expect: `#updates li.update` has count 10.
        await expect(updates).toHaveCount(10);

        // expect: Texts are 'Update 1 of 10' through 'Update 10 of 10' in order.
        await expect(updates).toHaveText(
          Array.from({ length: 10 }, (_, index) => `Update ${index + 1} of 10`),
        );

        // expect: `data-id` values are '1' through '10' in order.
        expect(
          await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
        ).toEqual(Array.from({ length: 10 }, (_, index) => String(index + 1)));

        // expect: SSE request URL contains `count=10&interval=200`, and `#start` is enabled again.
        expect(sseRequest.url()).toContain('count=10&interval=200');
        await expect(start).toBeEnabled();
      });
    });
  });
});

// From count-minimum.spec.ts
test.describe('count-minimum', () => {
  test.describe('Default and valid-parameter runs', () => {
    test('@regression Minimum count boundary delivers exactly one update', async ({ page }) => {
      let sseRequestPromise: Promise<import('@playwright/test').Request>;
      let start: import('@playwright/test').Locator;
      let connection: import('@playwright/test').Locator;
      let updates: import('@playwright/test').Locator;

      await test.step("Navigate to /live_updates?count=1&interval=200 and click 'Start updates'.", async () => {
        await page.goto('/live_updates?count=1&interval=200');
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

        // expect: `#start` is disabled immediately after the click.
        expect(immediateState?.disabled).toBe(true);
      });

      await test.step("Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 10 seconds).", async () => {
        const sseRequest = await sseRequestPromise;
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 15000,
        });

        // expect: SSE request URL contains `count=1&interval=200`.
        expect(sseRequest.url()).toContain('count=1&interval=200');

        // expect: `#updates li.update` has count 1.
        await expect(updates).toHaveCount(1);

        // expect: The single item has text 'Update 1 of 1' and `data-id` '1'.
        await expect(updates).toHaveText('Update 1 of 1');
        await expect(updates).toHaveAttribute('data-id', '1');

        // expect: `#start` is enabled again.
        await expect(start).toBeEnabled();
      });
    });
  });
});

// From count-out-of-range.spec.ts
test.describe('count-out-of-range', () => {
  test.describe('Query edge cases and error handling', () => {
    test('@regression Out-of-range count values are clamped to 1 and 10', async ({ page }) => {
      const start = page.locator('#start');
      const connection = page.locator('#connection');
      const updates = page.locator('#updates li.update');

      await test.step("Navigate to /live_updates?count=0&interval=200, capture the SSE request and click 'Start updates'.", async () => {
        await page.goto('/live_updates?count=0&interval=200');
        const zeroRequestPromise = page.waitForRequest(
          (request) => request.url().includes('/live_updates/events'),
          { timeout: 10000 },
        );
        await start.click();
        const zeroRequest = await zeroRequestPromise;

        // expect: SSE request URL includes `count=0&interval=200` (the page forwards digits as-is).
        expect(zeroRequest.url()).toContain('count=0&interval=200');

        // expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has exactly 1 item, text 'Update 1 of 1', `data-id` '1'.
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });
        await expect(updates).toHaveCount(1);
        await expect(updates).toHaveText('Update 1 of 1');
        await expect(updates).toHaveAttribute('data-id', '1');
      });

      await test.step("Navigate to /live_updates?count=11&interval=200, capture the SSE request and click 'Start updates'.", async () => {
        await page.goto('/live_updates?count=11&interval=200');
        const elevenRequestPromise = page.waitForRequest(
          (request) => request.url().includes('/live_updates/events'),
          { timeout: 10000 },
        );
        await start.click();
        const elevenRequest = await elevenRequestPromise;

        // expect: SSE request URL includes `count=11&interval=200`.
        expect(elevenRequest.url()).toContain('count=11&interval=200');

        // expect: Wait for 'Done: the server sent all updates' (timeout at least 20 seconds): list has exactly 10 items with texts 'Update 1 of 10'..'Update 10 of 10' and `data-id` '1'..'10'.
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 25000,
        });
        await expect(updates).toHaveCount(10);
        await expect(updates).toHaveText(
          Array.from({ length: 10 }, (_, index) => `Update ${index + 1} of 10`),
        );
        expect(
          await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
        ).toEqual(Array.from({ length: 10 }, (_, index) => String(index + 1)));

        // expect: `#start` is enabled after completion.
        await expect(start).toBeEnabled();
      });
    });
  });
});

// From default-run.spec.ts
test.describe('default-run', () => {
  test.describe('Default and valid-parameter runs', () => {
    test('@regression Default run streams five updates and finishes', async ({ page }) => {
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
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });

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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state', () => {
    test('@regression Fresh page shows disconnected state and no updates', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/live_updates.', async () => {
        await page.goto('/live_updates');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Live Updates' is visible.
        await expect(page.getByRole('heading', { name: 'Live Updates', level: 3 })).toBeVisible();

        // expect: Explanatory paragraph mentions Server-Sent Events, `?count=` (1 to 10) and `?interval=` (200 to 2000).
        const paragraph = page.locator('p').filter({ hasText: 'Server-Sent Events' });
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText('Server-Sent Events');
        await expect(paragraph).toContainText('?count=');
        await expect(paragraph).toContainText('1 to 10');
        await expect(paragraph).toContainText('?interval=');
        await expect(paragraph).toContainText('200 to 2000');
      });

      await test.step('Inspect the controls and status.', async () => {
        // expect: Button 'Start updates' (`#start`) is visible and enabled.
        const start = page.locator('#start');
        await expect(start).toBeVisible();
        await expect(start).toBeEnabled();
        await expect(start).toHaveText('Start updates');
        await expect(start).toHaveAttribute('type', 'button');

        // expect: Only one button exists on the page (no pause or resume button).
        await expect(page.locator('button')).toHaveCount(1);

        // expect: `#connection` is visible, has `role="status"`, and text 'Not connected'.
        const connection = page.locator('#connection');
        await expect(connection).toBeVisible();
        await expect(connection).toHaveAttribute('role', 'status');
        await expect(connection).toHaveText('Not connected');

        // expect: `#updates` is an empty list with 0 `li` items.
        const updates = page.locator('#updates');
        await expect(updates).toBeAttached();
        expect(await updates.evaluate((element) => element.tagName)).toBe('UL');
        expect(await updates.evaluate((element) => element.children.length)).toBe(0);
        await expect(page.locator('#updates li')).toHaveCount(0);
      });
    });
  });
});

// From invalid-params-fallback.spec.ts
test.describe('invalid-params-fallback', () => {
  test.describe('Query edge cases and error handling', () => {
    test('@regression Non-numeric count and interval fall back to server defaults', async ({
      page,
    }) => {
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
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 25000,
        });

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
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });
        await expect(updates).toHaveCount(5);
        await expect(updates).toHaveText(
          Array.from({ length: 5 }, (_, index) => `Update ${index + 1} of 5`),
        );
      });
    });
  });
});

// From partial-and-duplicate-params.spec.ts
test.describe('partial-and-duplicate-params', () => {
  test.describe('Query edge cases and error handling', () => {
    test('@regression Partially valid and repeated query parameters use first valid value', async ({
      page,
    }) => {
      const start = page.locator('#start');
      const connection = page.locator('#connection');
      const updates = page.locator('#updates li.update');

      await test.step("Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=abc, capture the SSE request, click 'Sta...", async () => {
        await page.goto('/live_updates?count=2&interval=abc');
        const firstRequestPromise = page.waitForRequest(
          (request) => request.url().includes('/live_updates/events'),
          { timeout: 10000 },
        );
        await start.click();
        const firstRequest = await firstRequestPromise;

        // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=2` (only count is forwarded).
        expect(firstRequest.url()).toBe(fullUrl('/live_updates/events?count=2'));

        // expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has 2 items 'Update 1 of 2', 'Update 2 of 2' with `data-id` '1', '2'.
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });
        await expect(updates).toHaveCount(2);
        await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
        expect(
          await updates.evaluateAll((items) => items.map((item) => item.getAttribute('data-id'))),
        ).toEqual(['1', '2']);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/live_updates?count=1&count=4&interval=200, capture the SSE request, cl...', async () => {
        await page.goto('/live_updates?count=1&count=4&interval=200');
        const secondRequestPromise = page.waitForRequest(
          (request) => request.url().includes('/live_updates/events'),
          { timeout: 10000 },
        );
        await start.click();
        const secondRequest = await secondRequestPromise;

        // expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=1&interval=200` (only the first `count` value is used).
        expect(secondRequest.url()).toBe(fullUrl('/live_updates/events?count=1&interval=200'));

        // expect: Wait for completion: list has exactly 1 item 'Update 1 of 1' with `data-id` '1'.
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 15000,
        });
        await expect(updates).toHaveCount(1);
        await expect(updates).toHaveText('Update 1 of 1');
        await expect(updates).toHaveAttribute('data-id', '1');
      });
    });
  });
});

// From restart-clears-and-reruns.spec.ts
test.describe('restart-clears-and-reruns', () => {
  test.describe('Restart behavior', () => {
    test('@regression Starting again after completion clears the list and reruns the stream', async ({
      page,
    }) => {
      let sseRequestUrls: string[];
      let start: import('@playwright/test').Locator;
      let connection: import('@playwright/test').Locator;
      let updates: import('@playwright/test').Locator;
      let secondRequestPromise: Promise<import('@playwright/test').Request>;

      await test.step('Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=200 and set up a request listener for `/...', async () => {
        await page.goto('/live_updates?count=2&interval=200');
        sseRequestUrls = [];
        page.on('request', (request) => {
          if (request.url().includes('/live_updates/events')) {
            sseRequestUrls.push(request.url());
          }
        });

        start = page.locator('#start');
        connection = page.locator('#connection');
        updates = page.locator('#updates li.update');
      });

      await test.step("Click 'Start updates' and wait for 'Done: the server sent all updates' (timeout at least 15 seconds).", async () => {
        const firstRequestPromise = page.waitForRequest(
          (request) => request.url().includes('/live_updates/events'),
          { timeout: 10000 },
        );
        await start.click();
        const firstRequest = await firstRequestPromise;
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });

        // expect: List has 2 items 'Update 1 of 2', 'Update 2 of 2' and `#start` is enabled.
        await expect(updates).toHaveCount(2);
        await expect(updates).toHaveText(['Update 1 of 2', 'Update 2 of 2']);
        await expect(start).toBeEnabled();

        // expect: One SSE request has been recorded.
        expect(firstRequest.url()).toBe(fullUrl('/live_updates/events?count=2&interval=200'));
        expect(sseRequestUrls).toHaveLength(1);
      });

      await test.step("Click 'Start updates' a second time.", async () => {
        secondRequestPromise = page.waitForRequest(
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
      });

      await test.step("Wait for 'Done: the server sent all updates' again (timeout at least 15 seconds).", async () => {
        const secondRequest = await secondRequestPromise;
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });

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
  });
});

// From slow-interval-connection-state.spec.ts
test.describe('slow-interval-connection-state', () => {
  test.describe('Default and valid-parameter runs', () => {
    test('@regression Slow interval exposes the intermediate connected state', async ({ page }) => {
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
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });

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
});

// From valid-query-params.spec.ts
test.describe('valid-query-params', () => {
  test.describe('Default and valid-parameter runs', () => {
    test('@regression Valid count and interval query parameters are forwarded and respected', async ({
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
        await expect(connection).toHaveText('Done: the server sent all updates', {
          timeout: 20000,
        });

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
});
