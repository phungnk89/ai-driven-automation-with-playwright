// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { webSocketUrl } from '../../data/urls';

// From connect.spec.ts
test.describe('connect', () => {
  test.describe('Connection lifecycle', () => {
    test('@regression Connect establishes the WebSocket connection', async ({ page }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';

      let urls: string[];
      let sent: string[];
      let received: string[];
      let wsPromise: Promise<import('@playwright/test').WebSocket>;
      let items: import('@playwright/test').Locator;

      await test.step("Navigate to /websocket and register a `page.on('websocket')` listener that collects the URL, framesent payloads and f...", async () => {
        urls = [];
        sent = [];
        received = [];
        wsPromise = page.waitForEvent('websocket');
        page.on('websocket', (ws) => {
          urls.push(ws.url());
          ws.on('framesent', (event) => sent.push(String(event.payload)));
          ws.on('framereceived', (event) => received.push(String(event.payload)));
        });
        await page.goto('/websocket');

        // expect: #connection text is 'Disconnected' and #connect is enabled.
        await expect(page.locator('#connection')).toHaveText('Disconnected');
        await expect(page.locator('#connect')).toBeEnabled();
      });

      await test.step("Click 'Connect' (#connect).", async () => {
        await page.locator('#connect').click();
        await wsPromise;

        // expect: #connection text becomes 'Connected'.
        await expect(page.locator('#connection')).toHaveText('Connected');

        // expect: #connect is disabled and #disconnect, #message and #send are enabled.
        await expect(page.locator('#connect')).toBeDisabled();
        await expect(page.locator('#disconnect')).toBeEnabled();
        await expect(page.locator('#message')).toBeEnabled();
        await expect(page.locator('#send')).toBeEnabled();

        // expect: #message is focused (document.activeElement is the message input).
        await expect(page.locator('#message')).toBeFocused();

        // expect: Page URL remains https://the-internet.herokuapp.com/websocket (no navigation).
        await expect(page).toHaveURL('/websocket');
      });

      await test.step('Inspect the captured WebSocket and the message list.', async () => {
        // expect: Exactly one WebSocket was created with URL webSocketUrl('/websocket/echo').
        expect(urls).toHaveLength(1);
        expect(urls[0]).toBe(webSocketUrl('/websocket/echo'));

        // expect: The first framereceived payload is exactly 'Connected. Send a message and the server sends it back.'.
        await expect.poll(() => received.length).toBeGreaterThanOrEqual(1);
        expect(received[0]).toBe(greeting);

        // expect: #messages contains exactly one list item with class 'message received' and text 'Connected. Send a message and the server sends it back.'.
        items = page.locator('#messages li');
        const receivedItems = page.locator('#messages li.message.received');
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveClass('message received');
        await expect(receivedItems.first()).toHaveText(greeting);

        // expect: No framesent payloads have been captured yet.
        expect(sent).toEqual([]);
      });

      await test.step("Verify the connection is live by sending a message (fill #message with 'ping' and click 'Send').", async () => {
        await page.locator('#message').fill('ping');
        await page.locator('#send').click();

        // expect: A framesent payload 'ping' is captured.
        await expect.poll(() => sent).toContain('ping');

        // expect: A framereceived payload 'Echo: ping' is captured.
        await expect.poll(() => received).toContain('Echo: ping');

        // expect: #messages now has 3 items: received greeting, sent 'ping', received 'Echo: ping'.
        await expect(items).toHaveCount(3);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        await expect(items.nth(1)).toHaveText('ping');
        await expect(items.nth(2)).toHaveClass('message received');
        await expect(items.nth(2)).toHaveText('Echo: ping');
      });
    });
  });
});

// From disconnect-reconnect-reload.spec.ts
test.describe('disconnect-reconnect-reload', () => {
  test.describe('Connection lifecycle', () => {
    test('@regression Disconnect, reconnect, and reload lifecycle', async ({ page }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      const urls: string[] = [];
      page.on('websocket', (ws) => {
        urls.push(ws.url());
      });

      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const sentItems = page.locator('#messages li.message.sent');
      const receivedItems = page.locator('#messages li.message.received');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows the greeting entry.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveClass('message received');
        await expect(receivedItems.first()).toHaveText(greeting);
      });

      await test.step("Fill #message with 'one' and click 'Send'; wait for the 'Echo: one' list item.", async () => {
        await input.fill('one');
        await send.click();
        await expect(receivedItems).toHaveCount(2);

        // expect: #messages has 3 items (greeting, sent 'one', received 'Echo: one').
        await expect(items).toHaveCount(3);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        await expect(items.nth(1)).toHaveText('one');
        await expect(items.nth(2)).toHaveClass('message received');
        await expect(items.nth(2)).toHaveText('Echo: one');
      });

      await test.step("Click 'Disconnect' (#disconnect).", async () => {
        await disconnect.click();

        // expect: #connection exact text is 'Disconnected (code 1000: Closed by the page)'.
        await expect(connection).toHaveText('Disconnected (code 1000: Closed by the page)');

        // expect: #connect is enabled; #disconnect, #message and #send are disabled.
        await expect(connect).toBeEnabled();
        await expect(disconnect).toBeDisabled();
        await expect(input).toBeDisabled();
        await expect(send).toBeDisabled();

        // expect: The 3 existing #messages items remain visible and unchanged.
        await expect(items).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(items.nth(i)).toBeVisible();
        }
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        await expect(items.nth(1)).toHaveText('one');
        await expect(items.nth(2)).toHaveClass('message received');
        await expect(items.nth(2)).toHaveText('Echo: one');

        // expect: #message value is empty and the input is not editable (disabled).
        await expect(input).toHaveValue('');
        await expect(input).toBeDisabled();
      });

      await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: A new WebSocket to webSocketUrl('/websocket/echo') is created.
        await expect.poll(() => urls.length).toBe(2);
        expect(urls[1]).toBe(webSocketUrl('/websocket/echo'));

        // expect: The previous message history is cleared; #messages has exactly one item, the received greeting 'Connected. Send a message and the server sends it back.'.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);

        // expect: #message, #send and #disconnect are enabled and #connect is disabled.
        await expect(input).toBeEnabled();
        await expect(send).toBeEnabled();
        await expect(disconnect).toBeEnabled();
        await expect(connect).toBeDisabled();
      });

      await test.step("Send 'after-reconnect' (fill #message and click 'Send').", async () => {
        await input.fill('after-reconnect');
        await send.click();

        // expect: #messages contains 'Echo: after-reconnect' as a received item.
        await expect(receivedItems).toHaveCount(2);
        await expect(receivedItems.last()).toHaveClass('message received');
        await expect(receivedItems.last()).toHaveText('Echo: after-reconnect');
        await expect(items).toHaveCount(3);
        await expect(sentItems).toHaveCount(1);
        await expect(sentItems.first()).toHaveText('after-reconnect');
      });

      await test.step('Reload the page (page.reload()) and wait for the page to finish loading.', async () => {
        await page.reload({ waitUntil: 'load' });

        // expect: #connection text is 'Disconnected' (no code suffix).
        await expect(connection).toHaveText('Disconnected');

        // expect: #messages is empty.
        await expect(items).toHaveCount(0);

        // expect: Only #connect is enabled; #disconnect, #message and #send are disabled.
        await expect(connect).toBeEnabled();
        await expect(disconnect).toBeDisabled();
        await expect(input).toBeDisabled();
        await expect(send).toBeDisabled();
      });
    });
  });
});

// From idle-timeout.spec.ts
test.describe('idle-timeout', () => {
  test.describe('Message limits and server-initiated closes', () => {
    test('@regression Server closes the connection after 30 seconds without messages', async ({
      page,
    }) => {
      test.setTimeout(90000);
      const greeting = 'Connected. Send a message and the server sends it back.';
      const closedStatus = 'Disconnected (code 1000: No messages for 30 seconds)';
      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const receivedItems = page.locator('#messages li.message.received');

      let connectedAt: number;

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await connect.click();
        await expect(connection).toHaveText('Connected');
        connectedAt = Date.now();

        // expect: #messages shows only the greeting; #message is enabled.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
        await expect(input).toBeEnabled();

        // expect: Allow an increased test timeout (e.g. 60 seconds) because this scenario waits about 30 seconds.
      });

      await test.step("Do not send any message; wait for #connection text to start with 'Disconnected'.", async () => {
        await expect(connection).toHaveText(/^Disconnected/, { timeout: 45000 });
        const elapsed = Date.now() - connectedAt;

        // expect: The close occurs about 30 seconds after connecting (observed at roughly 30.7 seconds).
        expect(elapsed).toBeGreaterThanOrEqual(25000);

        // expect: #connection exact text is 'Disconnected (code 1000: No messages for 30 seconds)'.
        await expect(connection).toHaveText(closedStatus);

        // expect: #connect is enabled; #disconnect, #message and #send are disabled.
        await expect(connect).toBeEnabled();
        await expect(disconnect).toBeDisabled();
        await expect(input).toBeDisabled();
        await expect(send).toBeDisabled();

        // expect: #messages still contains only the greeting received item (1 item); no echo items were added.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
      });

      await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows exactly 1 received greeting item.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);

        // expect: Fill #message with 'after-idle' and click 'Send' and wait for the echo; #messages shows received 'Echo: after-idle' and #connection stays 'Connected'.
        await input.fill('after-idle');
        await send.click();
        await expect(receivedItems).toHaveCount(2, { timeout: 10000 });
        await expect(receivedItems.last()).toHaveText('Echo: after-idle');
        await expect(connection).toHaveText('Connected');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Connection lifecycle', () => {
    test('@regression Initial page state is disconnected', async ({ page }) => {
      let wsUrls: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/websocket (baseURL + /websocket).', async () => {
        wsUrls = [];
        page.on('websocket', (ws) => {
          wsUrls.push(ws.url());
        });
        await page.goto('/websocket');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'WebSocket' is visible.
        await expect(page.getByRole('heading', { name: 'WebSocket', level: 3 })).toBeVisible();

        // expect: Intro paragraph is visible and contains the text 'The page talks to the server over a WebSocket.' and the code text 'Echo: <message>'.
        const intro = page.locator('.example > p').first();
        await expect(intro).toBeVisible();
        await expect(intro).toContainText('The page talks to the server over a WebSocket.');
        await expect(intro.locator('code')).toHaveText('Echo: <message>');
      });

      await test.step('Inspect the connection controls.', async () => {
        const connect = page.locator('#connect');
        const disconnect = page.locator('#disconnect');
        const connection = page.locator('#connection');

        // expect: 'Connect' button (#connect) is visible and enabled.
        await expect(connect).toBeVisible();
        await expect(connect).toBeEnabled();
        await expect(connect).toHaveText('Connect');

        // expect: 'Disconnect' button (#disconnect) is visible and disabled.
        await expect(disconnect).toBeVisible();
        await expect(disconnect).toBeDisabled();
        await expect(disconnect).toHaveText('Disconnect');

        // expect: #connection has role='status' and exact text 'Disconnected'.
        await expect(connection).toHaveAttribute('role', 'status');
        await expect(connection).toHaveText('Disconnected');
      });

      await test.step('Inspect the message form and list.', async () => {
        const input = page.locator('#message');
        const send = page.locator('#send');
        const messages = page.locator('#messages');

        // expect: 'Message' label and #message text input are present; #message is disabled and empty, has type='text', autocomplete='off' and no maxlength attribute.
        const label = page.locator('label[for="message"]');
        await expect(label).toBeVisible();
        await expect(label).toHaveText('Message');
        await expect(input).toBeVisible();
        await expect(input).toBeDisabled();
        await expect(input).toHaveValue('');
        await expect(input).toHaveAttribute('type', 'text');
        await expect(input).toHaveAttribute('autocomplete', 'off');
        expect(await input.getAttribute('maxlength')).toBeNull();

        // expect: 'Send' button (#send, type='submit') is visible and disabled.
        await expect(send).toBeVisible();
        await expect(send).toBeDisabled();
        await expect(send).toHaveText('Send');
        await expect(send).toHaveAttribute('type', 'submit');

        // expect: #messages list has aria-live='polite' and contains no list items.
        await expect(messages).toHaveAttribute('aria-live', 'polite');
        await expect(messages.locator('li')).toHaveCount(0);
      });

      await test.step('Check that no WebSocket connection is opened on page load.', async () => {
        // expect: No websocket event was emitted before any Connect click (register the listener before navigating; keep a counter).
        expect(wsUrls).toEqual([]);

        // expect: Header home link points to '/' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.locator('.home-link')).toHaveAttribute('href', '/');
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From max-size-accepted.spec.ts
test.describe('max-size-accepted', () => {
  test.describe('Message limits and server-initiated closes', () => {
    test('@regression Message at the maximum accepted size (992 bytes) is echoed', async ({
      page,
    }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const sentItems = page.locator('#messages li.message.sent');
      const receivedItems = page.locator('#messages li.message.received');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #connection text is 'Connected'.
        await expect(connection).toHaveText('Connected');
      });

      await test.step("Fill #message with exactly 992 ASCII characters ('a'.repeat(992)) and click 'Send'; wait for the echo.", async () => {
        const ascii = 'a'.repeat(992);
        await input.fill(ascii);
        await send.click();
        await expect(receivedItems).toHaveCount(2);

        // expect: #connection text remains 'Connected'.
        await expect(connection).toHaveText('Connected');

        // expect: #messages contains 3 items: the greeting, a sent item with textContent 'a'.repeat(992), and a received item with textContent 'Echo: ' + 'a'.repeat(992).
        await expect(items).toHaveCount(3);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(sentItems).toHaveCount(1);
        await expect(sentItems.first()).toHaveClass('message sent');
        expect(await sentItems.first().evaluate((el) => el.textContent)).toBe(ascii);
        await expect(receivedItems).toHaveCount(2);
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(`Echo: ${ascii}`);

        // expect: #disconnect and #send remain enabled.
        await expect(disconnect).toBeEnabled();
        await expect(send).toBeEnabled();
      });

      await test.step("Reload the page, reconnect, then fill #message with 248 emoji ('😀'.repeat(248), 992 UTF-8 bytes) and click 'Send'; w...", async () => {
        await page.reload({ waitUntil: 'load' });
        await connect.click();
        await expect(connection).toHaveText('Connected');
        const emoji = '😀'.repeat(248);
        await input.fill(emoji);
        await send.click();
        await expect(receivedItems).toHaveCount(2);

        // expect: #connection text remains 'Connected'.
        await expect(connection).toHaveText('Connected');

        // expect: The last received item's textContent is 'Echo: ' + '😀'.repeat(248).
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(`Echo: ${emoji}`);

        // expect: #messages has 3 items in total.
        await expect(items).toHaveCount(3);
      });

      await test.step("Reload the page, reconnect, then fill #message with 496 'é' characters ('é'.repeat(496), 992 UTF-8 bytes) and click '...", async () => {
        await page.reload({ waitUntil: 'load' });
        await connect.click();
        await expect(connection).toHaveText('Connected');
        const accented = 'é'.repeat(496);
        await input.fill(accented);
        await send.click();
        await expect(receivedItems).toHaveCount(2);

        // expect: #connection text remains 'Connected'.
        await expect(connection).toHaveText('Connected');

        // expect: The last received item's textContent is 'Echo: ' + 'é'.repeat(496).
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(
          `Echo: ${accented}`,
        );

        // expect: The limit is byte-based, not character-based (992 bytes accepted regardless of character count).
        await expect(items).toHaveCount(3);
        expect(await sentItems.first().evaluate((el) => el.textContent)).toBe(accented);
      });
    });
  });
});

// From message-limit.spec.ts
test.describe('message-limit', () => {
  test.describe('Message limits and server-initiated closes', () => {
    test('@regression Server closes the connection after 100 messages', async ({ page }) => {
      test.setTimeout(120000);
      const greeting = 'Connected. Send a message and the server sends it back.';
      const closedStatus = 'Disconnected (code 1000: Message limit (100) reached)';
      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const receivedItems = page.locator('#messages li.message.received');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows only the greeting.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
      });

      await test.step('Repeatedly send numbered messages using a loop: before each iteration check that #send is enabled; if enabled, fill #...', async () => {
        for (let n = 1; n <= 110; n++) {
          if (!(await send.isEnabled())) break;
          await input.fill('m' + n);
          try {
            await send.click({ timeout: 3000 });
          } catch {
            break;
          }
          // Wait until this message's echo is received or the connection has closed.
          await expect
            .poll(
              async () => {
                if (!(await send.isEnabled())) return true;
                const last = (await receivedItems.last().textContent()) ?? '';
                return last === `Echo: m${n}`;
              },
              { timeout: 10000 },
            )
            .toBe(true);
        }

        // expect: The loop exits because #send becomes disabled after the server closes the connection (at or before 110 sends); the loop must re-check that #send is enabled before each click so it never attempts to click the disabled button.
        await expect(send).toBeDisabled({ timeout: 15000 });
      });

      await test.step("Wait for the close to settle (status no longer 'Connected' and #send disabled).", async () => {
        await expect(connection).not.toHaveText('Connected', { timeout: 15000 });

        // expect: #connection exact text is 'Disconnected (code 1000: Message limit (100) reached)'.
        await expect(connection).toHaveText(closedStatus);

        // expect: #connect is enabled; #disconnect, #message and #send are disabled.
        await expect(connect).toBeEnabled();
        await expect(disconnect).toBeDisabled();
        await expect(input).toBeDisabled();
        await expect(send).toBeDisabled();

        // expect: #messages contains exactly 101 items with class 'message received' (the greeting plus 'Echo: m1' through 'Echo: m100') and the last received item's textContent is 'Echo: m100'.
        await expect(receivedItems).toHaveCount(101);
        await expect(receivedItems.last()).toHaveText('Echo: m100');

        // expect: #messages contains 100 'Echo: m<n>' received items; exact count of 'message sent' items is not asserted because sends issued while the server was closing may still be appended locally.
        const echoCount = await receivedItems.evaluateAll(
          (els) => els.filter((el) => (el.textContent ?? '').startsWith('Echo: ')).length,
        );
        expect(echoCount).toBe(100);
      });

      await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages is reset to exactly 1 received greeting item.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);

        // expect: Fill #message with 'after-limit' and click 'Send'; #messages shows received 'Echo: after-limit' and #connection stays 'Connected'.
        await input.fill('after-limit');
        await send.click();
        await expect(receivedItems).toHaveCount(2, { timeout: 10000 });
        await expect(receivedItems.last()).toHaveText('Echo: after-limit');
        await expect(connection).toHaveText('Connected');
      });
    });
  });
});

// From message-too-long.spec.ts
test.describe('message-too-long', () => {
  test.describe('Message limits and server-initiated closes', () => {
    test('@regression Message over the size limit closes the connection with code 1009', async ({
      page,
    }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      const closedStatus = 'Disconnected (code 1009: WebSocket frame length too large)';
      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const sentItems = page.locator('#messages li.message.sent');
      const receivedItems = page.locator('#messages li.message.received');

      let tooLongAscii: string;

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows only the greeting; #message, #send and #disconnect are enabled.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
        await expect(input).toBeEnabled();
        await expect(send).toBeEnabled();
        await expect(disconnect).toBeEnabled();
      });

      await test.step("Fill #message with 993 ASCII characters ('a'.repeat(993)) and click 'Send'.", async () => {
        tooLongAscii = 'a'.repeat(993);
        await input.fill(tooLongAscii);
        await send.click();

        // expect: #message value is cleared.
        await expect(input).toHaveValue('');
      });

      await test.step("Wait for #connection text to change from 'Connected'.", async () => {
        await expect(connection).toHaveText(closedStatus);

        // expect: #connection exact text is 'Disconnected (code 1009: WebSocket frame length too large)'.
        await expect(connection).toHaveText(closedStatus);

        // expect: #connect is enabled; #disconnect, #message and #send are disabled.
        await expect(connect).toBeEnabled();
        await expect(disconnect).toBeDisabled();
        await expect(input).toBeDisabled();
        await expect(send).toBeDisabled();

        // expect: #messages has exactly 2 items: the greeting and one 'message sent' item with textContent 'a'.repeat(993); no 'Echo:' item is present.
        await expect(items).toHaveCount(2);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(sentItems).toHaveCount(1);
        await expect(items.nth(1)).toHaveClass('message sent');
        expect(await items.nth(1).evaluate((el) => el.textContent)).toBe(tooLongAscii);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
        await expect(
          page.locator('#messages li.message.received', { hasText: 'Echo:' }),
        ).toHaveCount(0);
      });

      await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
        await connect.click();
        await expect(connection).toHaveText('Connected');

        // expect: The oversized sent entry is cleared; #messages has exactly 1 item, the received greeting.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveClass('message received');
        await expect(receivedItems.first()).toHaveText(greeting);

        // expect: Fill #message with 'after-1009' and click 'Send' and wait for the echo; #messages shows received 'Echo: after-1009' and #connection stays 'Connected'.
        await input.fill('after-1009');
        await send.click();
        await expect(receivedItems).toHaveCount(2);
        await expect(receivedItems.last()).toHaveText('Echo: after-1009');
        await expect(items).toHaveCount(3);
        await expect(connection).toHaveText('Connected');
      });

      await test.step("Reload, reconnect, and repeat the oversize check with 249 emoji ('😀'.repeat(249), 996 UTF-8 bytes).", async () => {
        await page.reload({ waitUntil: 'load' });
        await connect.click();
        await expect(connection).toHaveText('Connected');
        const tooLongEmoji = '😀'.repeat(249);
        await input.fill(tooLongEmoji);
        await send.click();

        // expect: After clicking 'Send', #connection becomes 'Disconnected (code 1009: WebSocket frame length too large)'.
        await expect(connection).toHaveText(closedStatus);

        // expect: No received echo item is added; #connect is enabled again.
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
        await expect(
          page.locator('#messages li.message.received', { hasText: 'Echo:' }),
        ).toHaveCount(0);
        await expect(items).toHaveCount(2);
        expect(await items.nth(1).evaluate((el) => el.textContent)).toBe(tooLongEmoji);
        await expect(connect).toBeEnabled();
      });

      await test.step("Reload, reconnect, and repeat the oversize check with a 1000-character ASCII message ('b'.repeat(1000)).", async () => {
        await page.reload({ waitUntil: 'load' });
        await connect.click();
        await expect(connection).toHaveText('Connected');
        const tooLong1000 = 'b'.repeat(1000);
        await input.fill(tooLong1000);
        await send.click();

        // expect: After clicking 'Send', #connection becomes 'Disconnected (code 1009: WebSocket frame length too large)'.
        await expect(connection).toHaveText(closedStatus);

        // expect: #messages contains only the greeting and the sent item; #connect is enabled again.
        await expect(items).toHaveCount(2);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        expect(await items.nth(1).evaluate((el) => el.textContent)).toBe(tooLong1000);
        await expect(connect).toBeEnabled();
      });
    });
  });
});

// From multiple-messages.spec.ts
test.describe('multiple-messages', () => {
  test.describe('Sending and echoing messages', () => {
    test('@regression Submit with Enter and send multiple messages in order', async ({ page }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      const received: string[] = [];
      const sentFrames: string[] = [];
      page.on('websocket', (ws) => {
        ws.on('framesent', (event) => sentFrames.push(String(event.payload)));
        ws.on('framereceived', (event) => received.push(String(event.payload)));
      });

      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const sentItems = page.locator('#messages li.message.sent');
      const receivedItems = page.locator('#messages li.message.received');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await page.locator('#connect').click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows only the greeting.
        await expect(items).toHaveCount(1);
        await expect(receivedItems).toHaveCount(1);
        await expect(receivedItems.first()).toHaveText(greeting);
      });

      await test.step("Fill #message with 'first' and press Enter while focus is in #message.", async () => {
        await input.fill('first');
        await input.press('Enter');

        // expect: #message value is cleared.
        await expect(input).toHaveValue('');

        // expect: #messages gains a sent item 'first'.
        await expect(sentItems).toHaveCount(1);
        await expect(sentItems.first()).toHaveClass('message sent');
        await expect(sentItems.first()).toHaveText('first');
      });

      await test.step("Wait for the echo of 'first', then fill #message with 'second' and click 'Send'; wait for the echo of 'second'.", async () => {
        await expect(receivedItems).toHaveCount(2);

        // expect: After 'first' is echoed, #messages has 3 items: received greeting, sent 'first', received 'Echo: first'.
        await expect(items).toHaveCount(3);
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        await expect(items.nth(1)).toHaveText('first');
        await expect(items.nth(2)).toHaveClass('message received');
        await expect(items.nth(2)).toHaveText('Echo: first');

        await input.fill('second');
        await send.click();
        await expect(receivedItems).toHaveCount(3);

        // expect: After 'second' is echoed, #messages has 5 items: the previous 3, then sent 'second', received 'Echo: second'.
        await expect(items).toHaveCount(5);
        await expect(items.nth(3)).toHaveClass('message sent');
        await expect(items.nth(3)).toHaveText('second');
        await expect(items.nth(4)).toHaveClass('message received');
        await expect(items.nth(4)).toHaveText('Echo: second');

        // expect: #connection text stays 'Connected' throughout.
        await expect(connection).toHaveText('Connected');
      });

      await test.step("Without pausing, fill #message with 'third', then send 'fourth' and 'fifth' in quick succession (fill + click 'Send'...", async () => {
        for (const message of ['third', 'fourth', 'fifth']) {
          await input.fill(message);
          await send.click();
        }
        await expect(receivedItems).toHaveCount(6);

        // expect: The three new 'message sent' items read exactly 'third', 'fourth', 'fifth' in that order.
        await expect(sentItems).toHaveCount(5);
        expect(await sentItems.evaluateAll((els) => els.map((el) => el.textContent))).toEqual([
          'first',
          'second',
          'third',
          'fourth',
          'fifth',
        ]);

        // expect: The three new 'message received' items read exactly 'Echo: third', 'Echo: fourth', 'Echo: fifth' in that order.
        const echoes = [
          'Echo: first',
          'Echo: second',
          'Echo: third',
          'Echo: fourth',
          'Echo: fifth',
        ];
        await expect(receivedItems).toHaveCount(6);
        expect(await receivedItems.evaluateAll((els) => els.map((el) => el.textContent))).toEqual([
          greeting,
          ...echoes,
        ]);

        // expect: Total #messages item count is 11 (greeting + 5 sent + 5 received).
        await expect(items).toHaveCount(11);

        // expect: Framereceived payloads for the run read 'Echo: first' through 'Echo: fifth' in send order.
        await expect.poll(() => received).toEqual([greeting, ...echoes]);

        // expect: Do not assert strict alternation of sent/received items for the rapid sends; assert sent items and received echo items separately.
        expect(sentFrames).toEqual(['first', 'second', 'third', 'fourth', 'fifth']);
        await expect(connection).toHaveText('Connected');
      });
    });
  });
});

// From send-echo.spec.ts
test.describe('send-echo', () => {
  test.describe('Sending and echoing messages', () => {
    test('@regression Send a message with the Send button and receive its echo', async ({
      page,
    }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      const sent: string[] = [];
      const received: string[] = [];
      page.on('websocket', (ws) => {
        ws.on('framesent', (event) => sent.push(String(event.payload)));
        ws.on('framereceived', (event) => received.push(String(event.payload)));
      });

      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await page.locator('#connect').click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages has 1 received greeting item.
        await expect(items).toHaveCount(1);
        await expect(items.first()).toHaveClass('message received');
        await expect(items.first()).toHaveText(greeting);

        // expect: #message and #send are enabled.
        await expect(input).toBeEnabled();
        await expect(send).toBeEnabled();
      });

      await test.step("Fill #message with 'hello world' and click 'Send'.", async () => {
        await input.fill('hello world');
        await send.click();

        // expect: #message value is cleared immediately after sending.
        await expect(input).toHaveValue('');

        // expect: #message remains enabled and #connection text remains 'Connected'.
        await expect(input).toBeEnabled();
        await expect(connection).toHaveText('Connected');
      });

      await test.step('Wait for the echo to appear in #messages.', async () => {
        await expect(items).toHaveCount(3);

        // expect: #messages turns into the greeting plus two new items in order: an item with class 'message sent' and text 'hello world', then an item with class 'message received' and text 'Echo: hello world'.
        await expect(items.nth(0)).toHaveClass('message received');
        await expect(items.nth(0)).toHaveText(greeting);
        await expect(items.nth(1)).toHaveClass('message sent');
        await expect(items.nth(1)).toHaveText('hello world');
        await expect(items.nth(2)).toHaveClass('message received');
        await expect(items.nth(2)).toHaveText('Echo: hello world');

        // expect: Captured WebSocket frames include framesent payload 'hello world' and framereceived payload 'Echo: hello world'.
        await expect.poll(() => sent).toContain('hello world');
        await expect.poll(() => received).toContain('Echo: hello world');

        // expect: #messages contains exactly 3 items in total (greeting, sent, received).
        await expect(items).toHaveCount(3);
      });
    });
  });
});

// From special-characters.spec.ts
test.describe('special-characters', () => {
  test.describe('Sending and echoing messages', () => {
    test('@regression Special characters, HTML-like content, empty, and whitespace messages', async ({
      page,
    }) => {
      const greeting = 'Connected. Send a message and the server sends it back.';
      let dialogFired = false;
      page.on('dialog', async (dialog) => {
        dialogFired = true;
        await dialog.dismiss();
      });

      const connection = page.locator('#connection');
      const input = page.locator('#message');
      const send = page.locator('#send');
      const items = page.locator('#messages li');
      const sentItems = page.locator('#messages li.message.sent');
      const receivedItems = page.locator('#messages li.message.received');

      await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
        await page.goto('/websocket');
        await page.locator('#connect').click();
        await expect(connection).toHaveText('Connected');

        // expect: #messages shows only the greeting.
        await expect(items).toHaveCount(1);
        await expect(items.first()).toHaveClass('message received');
        await expect(items.first()).toHaveText(greeting);
      });

      await test.step("With #message empty, click 'Send' and press Enter in #message.", async () => {
        await send.click();
        await input.press('Enter');

        // expect: #messages still has exactly 1 item (the greeting); nothing is sent for an empty message.
        await expect(items).toHaveCount(1);

        // expect: #connection text remains 'Connected'.
        await expect(connection).toHaveText('Connected');
      });

      await test.step("Fill #message with three spaces (' ') and click 'Send'.", async () => {
        await input.fill('   ');
        await send.click();
        await expect(receivedItems).toHaveCount(2);

        // expect: An item with class 'message sent' is appended whose textContent is exactly '   '.
        await expect(sentItems).toHaveCount(1);
        await expect(sentItems.first()).toHaveClass('message sent');
        expect(await sentItems.first().evaluate((el) => el.textContent)).toBe('   ');

        // expect: An item with class 'message received' is appended whose textContent is exactly 'Echo:    ' (the 'Echo: ' prefix followed by the three spaces).
        await expect(receivedItems).toHaveCount(2);
        await expect(receivedItems.last()).toHaveClass('message received');
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe('Echo: ' + '   ');

        // expect: #connection text remains 'Connected'.
        await expect(connection).toHaveText('Connected');
      });

      await test.step('Fill #message with `<script>alert("x")</script> & "quotes" \'single\' 😀 日本語` and click \'Send\'.', async () => {
        const htmlMessage = `<script>alert("x")</script> & "quotes" 'single' 😀 日本語`;
        await input.fill(htmlMessage);
        await send.click();
        await expect(receivedItems).toHaveCount(3);

        // expect: A sent item is appended with that exact textContent.
        await expect(sentItems).toHaveCount(2);
        expect(await sentItems.last().evaluate((el) => el.textContent)).toBe(htmlMessage);

        // expect: The received item has textContent `Echo: <script>alert("x")</script> & "quotes" 'single' 😀 日本語`.
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(
          `Echo: ${htmlMessage}`,
        );

        // expect: The received item's innerHTML is escaped (no `<script>` element is created inside #messages), no browser dialog opens, and #connection stays 'Connected'.
        const receivedHtml = await receivedItems.last().evaluate((el) => el.innerHTML);
        expect(receivedHtml).toContain('&lt;script&gt;');
        expect(receivedHtml).toContain('&amp;');
        await expect(page.locator('#messages script')).toHaveCount(0);
        expect(dialogFired).toBe(false);
        await expect(connection).toHaveText('Connected');
      });

      await test.step("Fill #message with 'Echo: nested' and click 'Send'.", async () => {
        await input.fill('Echo: nested');
        await send.click();
        await expect(receivedItems).toHaveCount(4);

        // expect: The received item textContent is exactly 'Echo: Echo: nested' (the server always adds one 'Echo: ' prefix).
        expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(
          'Echo: Echo: nested',
        );
      });
    });
  });
});
