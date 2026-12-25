// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { webSocketUrl } from '../../data/urls';

test.describe('Connection lifecycle', () => {
  test('Disconnect, reconnect, and reload lifecycle', async ({ page }) => {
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
