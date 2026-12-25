// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { webSocketUrl } from '../../data/urls';

test.describe('Connection lifecycle', () => {
  test('Connect establishes the WebSocket connection', async ({ page }) => {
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
