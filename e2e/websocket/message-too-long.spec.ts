// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Message limits and server-initiated closes', () => {
  test('Message over the size limit closes the connection with code 1009', async ({ page }) => {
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
      await expect(page.locator('#messages li.message.received', { hasText: 'Echo:' })).toHaveCount(
        0,
      );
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
      await expect(page.locator('#messages li.message.received', { hasText: 'Echo:' })).toHaveCount(
        0,
      );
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
